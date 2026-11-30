import PMS from "../../utils/pms";

export const API = "http://localhost:3000";
export const ENDPOINTS = {
    projects: `${API}/projects`,
    members: `${API}/teamMembers`,
    users: `${API}/users`,
    meetings: `${API}/meetings`,
    requests: `${API}/meetingRequests`,
    notifications: `${API}/notifications`
};

export const EMPTY_SCHEDULE = {
    title: "", project: "", attendees: [], date: "", time: "",
    duration: "30", agenda: "", link: ""
};
export const EMPTY_REQUEST = {
    project: "", title: "", agenda: "", date: "", time: ""
};

export function getCurrentUser() {
    const pmsUser = PMS.getUser();
    if (pmsUser) return pmsUser;

    for (const key of ["pmsSession", "loggedInUser", "currentUser", "loggedInUserData", "user"]) {
        try {
            const value = localStorage.getItem(key);
            if (!value) continue;
            const parsed = JSON.parse(value);
            const user = parsed?.user || parsed;
            if (user && (user.id != null || user.email)) return user;
        } catch (_) {
            // Try the next supported session storage key.
        }
    }
    return null;
}

export const nameOf = (user) =>
    user?.name || [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.fullName || user?.username || user?.email || "User";
export const emailOf = (user) => String(user?.email || "").trim().toLowerCase();
export const idOf = (user) => user?.id == null ? "" : String(user.id);
export const roleOf = (user) =>
    String(user?.role || user?.userType || user?.accountType || "").trim().toLowerCase();
export const sameUser = (a, b) =>
    !!a && !!b && (
        (idOf(a) && idOf(b) && idOf(a) === idOf(b)) ||
        (emailOf(a) && emailOf(b) && emailOf(a) === emailOf(b))
    );
export const projectName = (project) =>
    project?.projectName || project?.name || project?.title || "Untitled Project";
export const projectId = (project) => project?.id == null ? "" : String(project.id);

export function projectKeys(project) {
    if (!project) return [];
    return [projectId(project), projectName(project)]
        .filter(Boolean).map((value) => String(value).toLowerCase());
}

export function isProjectMember(member, project) {
    const keys = projectKeys(project);
    const directValues = [member.projectId, member.project_id, member.project, member.projectName]
        .filter((value) => value != null).map((value) => String(value).toLowerCase());
    if (directValues.some((value) => keys.includes(value))) return true;

    const many = member.projectIds || member.projects;
    if (!Array.isArray(many)) return false;

    return many.some((value) => {
        const key = typeof value === "object"
            ? value.id ?? value.projectId ?? value.projectName ?? value.name
            : value;
        return key != null && keys.includes(String(key).toLowerCase());
    });
}

export async function apiGet(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Request failed: ${url} (${response.status})`);
    return response.json();
}

export async function apiPost(url, data) {
    const response = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`Could not save data to ${url}`);
    return response.json();
}

export async function apiPatch(url, data) {
    const response = await fetch(url, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`Could not update ${url}`);
    return response.json();
}

export function meetingDateTime(meeting) {
    if (!meeting.date) return null;
    const value = new Date(`${meeting.date}T${meeting.time || "00:00"}`);
    return Number.isNaN(value.getTime()) ? null : value;
}

export function effectiveMeetingStatus(meeting) {
    const savedStatus = String(meeting.status || "").toLowerCase();
    if (savedStatus === "cancelled") return "cancelled";
    if (savedStatus === "completed") return "completed";
    const dateTime = meetingDateTime(meeting);
    return dateTime && dateTime < new Date() ? "completed" : "upcoming";
}

export function createMeetingHelpers({ currentUser, projects, members, users, meetings }) {
    const isAdmin = () =>
        ["admin", "administrator", "hr"].includes(roleOf(currentUser));
    const isManager = () =>
        isAdmin() || ["manager", "project manager", "department head", "team leader",
            "team lead", "lead"].includes(roleOf(currentUser));
    const findUserForMember = (member) =>
        users.find((user) => emailOf(user) && emailOf(user) === emailOf(member)) ||
        users.find((user) => member.userId != null && idOf(user) === String(member.userId)) || null;
    const projectForMeeting = (meeting) => {
        const keys = [meeting.projectId, meeting.project_id, meeting.projectName, meeting.project]
            .filter((value) => value != null).map((value) => String(value).toLowerCase());
        return projects.find((project) =>
            projectKeys(project).some((key) => keys.includes(key))) || null;
    };
    const isAssignedToUser = (record) => {
        if (!currentUser || !record) return false;
        const ids = [record.organizerId, record.createdById, record.managerId, record.recipientId,
            record.userId, record.employeeId, record.requesterId, record.reviewedById]
            .filter((value) => value != null).map(String);
        const emails = [record.organizerEmail, record.createdByEmail, record.managerEmail,
            record.recipientEmail, record.userEmail, record.employeeEmail, record.requesterEmail]
            .filter(Boolean).map((value) => String(value).toLowerCase());
        return (idOf(currentUser) && ids.includes(idOf(currentUser))) ||
            (emailOf(currentUser) && emails.includes(emailOf(currentUser)));
    };
    const meetingVisibleToUser = (meeting) => {
        if (!currentUser || !meeting) return false;
        if (isAdmin()) return true;
        if (isAssignedToUser(meeting)) return true;

        const attendeeIds = (meeting.attendeeIds || []).map(String);
        const attendeeEmails = (meeting.attendeeEmails || []).map((value) => String(value).toLowerCase());
        if (attendeeIds.includes(idOf(currentUser)) || attendeeEmails.includes(emailOf(currentUser))) return true;

        const attendees = meeting.attendees || [];
        if (Array.isArray(attendees) && attendees.some((attendee) => {
            if (typeof attendee !== "object") {
                return String(attendee) === idOf(currentUser) ||
                    String(attendee).toLowerCase() === emailOf(currentUser);
            }
            return sameUser(attendee, currentUser);
        })) return true;

        const project = projectForMeeting(meeting);
        return !!project && members.some((member) =>
            isProjectMember(member, project) &&
            sameUser(findUserForMember(member), currentUser));
    };
    const userCanAccessProject = (project) => {
        if (isAdmin()) return true;
        if (members.some((member) => isProjectMember(member, project) &&
            sameUser(findUserForMember(member), currentUser))) return true;
        return meetings.some((meeting) =>
            meetingVisibleToUser(meeting) && projectForMeeting(meeting) &&
            projectId(projectForMeeting(meeting)) === projectId(project));
    };
    const managerForProject = (project) => {
        if (!project) return null;
        const managerRoles = ["manager", "project manager", "team leader", "team lead",
            "department head", "admin", "administrator", "hr"];
        const assigned = members.filter((member) => isProjectMember(member, project))
            .map(findUserForMember).filter(Boolean)
            .find((user) => managerRoles.includes(roleOf(user)));
        if (assigned) return assigned;

        const managerId = String(project.managerId ?? project.projectManagerId ?? project.teamLeaderId ?? "");
        const managerEmail = String(project.managerEmail ?? project.projectManagerEmail ??
            project.teamLeaderEmail ?? "").toLowerCase();
        const direct = users.find((user) =>
            (managerId && idOf(user) === managerId) ||
            (managerEmail && emailOf(user) === managerEmail));
        return direct || users.find((user) => managerRoles.includes(roleOf(user))) || null;
    };
    const getProjectCandidates = (project) => {
        if (!project) return [];
        const candidates = members.filter((member) => isProjectMember(member, project))
            .map((member) => {
                const user = findUserForMember(member);
                if (user) return user;
                if (member.email || member.userId != null) {
                    return { id: member.userId ?? member.id, email: member.email || "",
                        name: nameOf(member), role: member.role || "" };
                }
                return null;
            }).filter(Boolean);
        const manager = managerForProject(project);
        if (manager && !candidates.some((user) => sameUser(user, manager))) candidates.push(manager);
        return candidates.filter((user, index, all) =>
            all.findIndex((other) => sameUser(other, user)) === index);
    };
    const canReviewRequest = (request) =>
        isManager() && (isAdmin() ||
            sameUser({ id: request.managerId, email: request.managerEmail }, currentUser));
    const requestBelongsToUser = (request) =>
        sameUser({ id: request.requesterId, email: request.requesterEmail }, currentUser) ||
        sameUser({ id: request.managerId, email: request.managerEmail }, currentUser) ||
        sameUser({ id: request.recipientId, email: request.recipientEmail }, currentUser);

    return {
        isAdmin, isManager, projectForMeeting, meetingVisibleToUser, userCanAccessProject,
        managerForProject, getProjectCandidates, canReviewRequest, requestBelongsToUser
    };
}
