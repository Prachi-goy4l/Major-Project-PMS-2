import { useCallback, useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import MeetingsHeader from "../components/meetings/MeetingsHeader";
import MeetingStats from "../components/meetings/MeetingStats";
import MeetingList from "../components/meetings/MeetingList";
import MeetingCalendar from "../components/meetings/MeetingCalendar";
import MeetingRequests from "../components/meetings/MeetingRequests";
import ScheduleMeetingModal from "../components/meetings/ScheduleMeetingModal";
import RequestMeetingModal from "../components/meetings/RequestMeetingModal";
import {
    ENDPOINTS, EMPTY_SCHEDULE, EMPTY_REQUEST, apiGet, apiPost, apiPatch,
    getCurrentUser, nameOf, emailOf, idOf, sameUser, projectName, projectId,
    meetingDateTime, effectiveMeetingStatus, createMeetingHelpers
} from "../components/meetings/meetingUtils";
export default function Meetings() {
    useEffect(() => { document.title = "Meetings - WorkSphere"; }, []);
    const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
    const [projects, setProjects] = useState([]);
    const [members, setMembers] = useState([]);
    const [users, setUsers] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loaded, setLoaded] = useState(false);
    const [calendarShown, setCalendarShown] = useState(false), [calendarDate, setCalendarDate] = useState(() => new Date());
    const [dateView, setDateView] = useState(null);
    const [pageMessage, setPageMessage] = useState(null);
    const [projectFilter, setProjectFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [reviewingId, setReviewingId] = useState(null);
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const [requestOpen, setRequestOpen] = useState(false);
    const [schedule, setSchedule] = useState(EMPTY_SCHEDULE);
    const [requestForm, setRequestForm] = useState(EMPTY_REQUEST);
    const [scheduleMessage, setScheduleMessage] = useState(null), [requestMessage, setRequestMessage] = useState(null);
    const [scheduleBusy, setScheduleBusy] = useState(false);
    const [requestBusy, setRequestBusy] = useState(false);

    const showMessage = useCallback((text, error = false) => setPageMessage({ text, error }), []);
    const helpers = useMemo(() => createMeetingHelpers({
        currentUser, projects, members, users, meetings
    }), [currentUser, projects, members, users, meetings]);
    const {
        isAdmin, isManager, projectForMeeting, meetingVisibleToUser, userCanAccessProject,
        managerForProject, getProjectCandidates, canReviewRequest, requestBelongsToUser
    } = helpers;

    const createNotification = useCallback(async (recipient, title, message, type, relatedId) => {
        if (!recipient || (!idOf(recipient) && !emailOf(recipient))) {
            throw new Error("Notification recipient must have a user ID or email.");
        }
        return apiPost(ENDPOINTS.notifications, {
            recipientId: idOf(recipient), recipientEmail: emailOf(recipient),
            title, message, type, relatedId: String(relatedId ?? ""), read: false,
            createdAt: new Date().toISOString()
        });
    }, []);

    const loadPage = useCallback(async () => {
        const user = getCurrentUser();
        setCurrentUser(user);
        if (!user) return showMessage("Please log in before opening Meetings.", true);
        try {
            const [projectData, memberData, userData, meetingData, requestData] =
                await Promise.all([
                    apiGet(ENDPOINTS.projects), apiGet(ENDPOINTS.members),
                    apiGet(ENDPOINTS.users), apiGet(ENDPOINTS.meetings),
                    apiGet(ENDPOINTS.requests)
                ]);
            setProjects(Array.isArray(projectData) ? projectData : []);
            setMembers(Array.isArray(memberData) ? memberData : []);
            setUsers(Array.isArray(userData) ? userData : []);
            setMeetings(Array.isArray(meetingData) ? meetingData : []);
            setRequests(Array.isArray(requestData) ? requestData : []);
            setDateView(null); setLoaded(true); setCalendarShown(true);
            setScheduleMessage(null); setRequestMessage(null);
        } catch (error) {
            console.error("Meetings loading error:", error);
            showMessage("Could not load meeting data. Check that JSON Server is running and db.json contains meeting data.", true);
        }
    }, [showMessage]);

    useEffect(() => { loadPage(); }, [loadPage]);
    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                setScheduleOpen(false); setRequestOpen(false);
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    const permitted = loaded ? projects.filter(userCanAccessProject) : [];
    const permittedValue = (value) =>
        permitted.some((project) => projectId(project) === value) ? value : "";
    const scheduleProject = projects.find((project) => projectId(project) === schedule.project) || null;
    const attendeeCandidates = loaded ? getProjectCandidates(scheduleProject) : [];
    const requestProject = projects.find((project) => projectId(project) === requestForm.project) || null;
    const requestManager = loaded && requestProject ? managerForProject(requestProject) : null;
    const requestManagerValue = requestManager ? idOf(requestManager) || emailOf(requestManager) : "";
    const visibleMeetings = meetings.filter(meetingVisibleToUser);
    const relevantRequests = requests.filter((request) => isAdmin() || requestBelongsToUser(request));
    const listedMeetings = meetings.filter((meeting) => {
        if (!meetingVisibleToUser(meeting)) return false;
        const project = projectForMeeting(meeting);
        const meetingProjectId = project ? projectId(project) : String(meeting.projectId ?? "");
        if (projectFilter && meetingProjectId !== projectFilter) return false;
        const status = effectiveMeetingStatus(meeting);
        return !statusFilter || status === statusFilter;
    }).sort((a, b) =>
        (meetingDateTime(a)?.getTime() || 0) - (meetingDateTime(b)?.getTime() || 0));
    const stats = loaded ? {
        total: visibleMeetings.length,
        upcoming: visibleMeetings.filter((meeting) => effectiveMeetingStatus(meeting) === "upcoming").length,
        completed: visibleMeetings.filter((meeting) => effectiveMeetingStatus(meeting) === "completed").length,
        pending: relevantRequests.filter((request) => String(request.status || "pending").toLowerCase() === "pending").length
    } : { total: 0, upcoming: 0, completed: 0, pending: 0 };

    function openScheduleModal() {
        if (!isManager()) return showMessage("Only managers and administrators can schedule meetings.", true);
        setSchedule(EMPTY_SCHEDULE); setScheduleMessage(null); setScheduleOpen(true);
    }
    function openRequestModal() {
        setRequestForm(EMPTY_REQUEST); setRequestMessage(null); setRequestOpen(true);
    }
    function scheduleField(name, value) {
        setSchedule((current) => ({ ...current, [name]: value }));
    }
    function requestField(name, value) {
        setRequestForm((current) => ({ ...current, [name]: value }));
    }

    async function handleSchedule(event) {
        event.preventDefault();
        if (!isManager()) return setScheduleMessage({ text: "Only managers and administrators can schedule meetings.", error: true });
        if (!scheduleProject) return setScheduleMessage({ text: "Please select a project.", error: true });
        const recipients = getProjectCandidates(scheduleProject).filter((user) =>
            schedule.attendees.includes(emailOf(user) || idOf(user)));
        if (!recipients.length) return setScheduleMessage({ text: "Please select at least one attendee.", error: true });
        const title = schedule.title.trim();
        if (!title || !schedule.date || !schedule.time) {
            return setScheduleMessage({ text: "Please fill in the meeting title, date, and time.", error: true });
        }
        const scheduledDate = new Date(`${schedule.date}T${schedule.time}`);
        if (Number.isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
            return setScheduleMessage({ text: "Please select a future date and time.", error: true });
        }
        setScheduleBusy(true);
        try {
            const meeting = {
                title, projectId: projectId(scheduleProject), projectName: projectName(scheduleProject),
                date: schedule.date, time: schedule.time, duration: Number(schedule.duration || 30),
                agenda: schedule.agenda.trim(), link: schedule.link.trim(),
                organizerId: idOf(currentUser), organizerEmail: emailOf(currentUser),
                organizerName: nameOf(currentUser),
                attendeeIds: recipients.map(idOf).filter(Boolean),
                attendeeEmails: recipients.map(emailOf).filter(Boolean),
                status: "scheduled", createdAt: new Date().toISOString()
            };
            const saved = await apiPost(ENDPOINTS.meetings, meeting);
            await Promise.allSettled(recipients.map((recipient) =>
                createNotification(recipient, `Meeting invitation: ${title}`,
                    `${nameOf(currentUser)} invited you to "${title}" on ${schedule.date} at ${schedule.time}.`,
                    "meeting_invitation", saved.id)));
            document.dispatchEvent(new CustomEvent("workSphereNotificationCreated"));
            setScheduleOpen(false); setSchedule(EMPTY_SCHEDULE);
            showMessage("Meeting scheduled successfully."); await loadPage();
        } catch (error) {
            console.error("Schedule meeting error:", error);
            setScheduleMessage({ text: "Could not schedule the meeting. Check JSON Server and try again.", error: true });
        } finally {
            setScheduleBusy(false);
        }
    }

    async function handleRequest(event) {
        event.preventDefault();
        if (!requestProject) return setRequestMessage({ text: "Please select a project.", error: true });
        if (!requestManager) return setRequestMessage({ text: "No manager was found for this project.", error: true });
        const title = requestForm.title.trim();
        const agenda = requestForm.agenda.trim();
        if (!title || !agenda) return setRequestMessage({ text: "Please enter the meeting subject and details.", error: true });
        setRequestBusy(true);
        try {
            const saved = await apiPost(ENDPOINTS.requests, {
                title, agenda, projectId: projectId(requestProject), projectName: projectName(requestProject),
                requesterId: idOf(currentUser), requesterEmail: emailOf(currentUser),
                requesterName: nameOf(currentUser), managerId: idOf(requestManager),
                managerEmail: emailOf(requestManager), preferredDate: requestForm.date,
                preferredTime: requestForm.time, status: "pending", createdAt: new Date().toISOString()
            });
            await createNotification(requestManager, `Meeting request from ${nameOf(currentUser)}`,
                `${nameOf(currentUser)} requested a meeting about "${title}".`, "meeting_request", saved.id);
            document.dispatchEvent(new CustomEvent("workSphereNotificationCreated"));
            setRequestOpen(false); setRequestForm(EMPTY_REQUEST);
            showMessage("Meeting request sent to your manager."); await loadPage();
        } catch (error) {
            console.error("Request meeting error:", error);
            setRequestMessage({ text: "Could not send the request. Check JSON Server and try again.", error: true });
        } finally {
            setRequestBusy(false);
        }
    }

    async function reviewRequest(requestId, decision) {
        const request = requests.find((item) => String(item.id) === String(requestId));
        if (!request || !canReviewRequest(request)) return showMessage("You are not authorized to review this request.", true);
        if (!["approved", "rejected"].includes(decision)) return;
        setReviewingId(String(requestId));
        try {
            await apiPatch(`${ENDPOINTS.requests}/${encodeURIComponent(request.id)}`, {
                status: decision, reviewedById: idOf(currentUser), reviewedAt: new Date().toISOString()
            });
            const requester = users.find((user) =>
                sameUser({ id: request.requesterId, email: request.requesterEmail }, user));
            if (requester) {
                await createNotification(requester, `Meeting request ${decision}`,
                    `Your meeting request "${request.title}" was ${decision}.`,
                    "meeting_request_update", request.id);
                document.dispatchEvent(new CustomEvent("workSphereNotificationCreated"));
            }
            showMessage(`Meeting request ${decision}.`);
            setReviewingId(null); await loadPage();
        } catch (error) {
            console.error("Review request error:", error);
            showMessage("Could not update the meeting request. Please try again.", true);
            setReviewingId(null);
        }
    }
    return (
        <Layout activePage="meetings">
            <div className="container"><main className="main-content"><div className="page-content">
                <section className="meetings-page">
                    <MeetingsHeader noUser={!currentUser} isManager={isManager}
                        openRequestModal={openRequestModal} openScheduleModal={openScheduleModal} />
                    <div id="meetingMessage"
                        className={`page-message${pageMessage?.error ? " error" : ""}`}
                        role="status" aria-live="polite" hidden={!pageMessage}>
                        {pageMessage?.text || ""}
                    </div>
                    <MeetingStats stats={stats} />
                    <div className="content-grid">
                        <section className="panel">
                            <div className="panel-heading"><h2>Meeting Schedule</h2></div>
                            <div className="meeting-filters">
                                <select id="projectFilter" aria-label="Filter by project"
                                    value={permittedValue(projectFilter)}
                                    onChange={(event) => { setProjectFilter(event.target.value); setDateView(null); }}>
                                    <option value="">All Projects</option>
                                    {permitted.map((project) => (
                                        <option key={projectId(project)} value={projectId(project)}>
                                            {projectName(project)}
                                        </option>
                                    ))}
                                </select>
                                <select id="statusFilter" aria-label="Filter by meeting status"
                                    value={statusFilter}
                                    onChange={(event) => { setStatusFilter(event.target.value); setDateView(null); }}>
                                    <option value="">All Statuses</option>
                                    <option value="upcoming">Upcoming</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div id="meetingList" className="meeting-list">
                                <MeetingList loaded={loaded} dateView={dateView} meetings={meetings}
                                    listedMeetings={listedMeetings} meetingVisibleToUser={meetingVisibleToUser}
                                    projectForMeeting={projectForMeeting} projectName={projectName}
                                    effectiveMeetingStatus={effectiveMeetingStatus} />
                            </div>
                        </section>
                        <aside className="right-column">
                            <MeetingCalendar calendarShown={calendarShown} calendarDate={calendarDate}
                                meetings={meetings} meetingVisibleToUser={meetingVisibleToUser}
                                shiftMonth={(delta) => setCalendarDate((date) => {
                                    const next = new Date(date);
                                    next.setMonth(next.getMonth() + delta);
                                    return next;
                                })} setDateView={setDateView} />
                        </aside>
                    </div>
                    <section className="panel requests-panel" id="requestsPanel">
                        <div className="panel-heading"><div>
                            <h2>Meeting Requests</h2>
                            <p className="muted">Review requests or check the status of your requests.</p>
                        </div></div>
                        <div id="meetingRequestsList">
                            <MeetingRequests loaded={loaded} relevantRequests={relevantRequests}
                                reviewingId={reviewingId} canReviewRequest={canReviewRequest}
                                reviewRequest={reviewRequest} />
                        </div>
                    </section>
                </section>
            </div></main></div>
            <ScheduleMeetingModal open={scheduleOpen} close={() => setScheduleOpen(false)}
                schedule={schedule} scheduleField={scheduleField}
                scheduleProjectChange={(value) => setSchedule((current) => ({ ...current, project: value, attendees: [] }))}
                permitted={permitted} permittedValue={permittedValue} attendeeCandidates={attendeeCandidates}
                nameOf={nameOf} emailOf={emailOf} idOf={idOf} projectId={projectId} projectName={projectName}
                scheduleMessage={scheduleMessage} scheduleBusy={scheduleBusy} handleSchedule={handleSchedule} />
            <RequestMeetingModal open={requestOpen} close={() => setRequestOpen(false)}
                requestForm={requestForm} requestField={requestField} permitted={permitted}
                permittedValue={permittedValue} projectId={projectId} projectName={projectName}
                requestProject={requestProject} requestManager={requestManager}
                requestManagerValue={requestManagerValue} nameOf={nameOf}
                requestMessage={requestMessage} requestBusy={requestBusy} handleRequest={handleRequest} />
        </Layout>
    );
}
