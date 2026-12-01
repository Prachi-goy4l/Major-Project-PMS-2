export default function MeetingList({
    loaded,
    dateView,
    meetings,
    listedMeetings,
    meetingVisibleToUser,
    projectForMeeting,
    projectName,
    effectiveMeetingStatus
}) {
    if (!loaded) {
        return <div className="empty-state">Loading meetings...</div>;
    }

    if (dateView) {
        const dateMeetings = meetings.filter((meeting) =>
            meetingVisibleToUser(meeting) && meeting.date === dateView
        );

        if (!dateMeetings.length) {
            return (
                <div className="empty-state">
                    <p>No meetings scheduled for {dateView}.</p>
                </div>
            );
        }

        return dateMeetings.map((meeting) => (
            <article className="meeting-card" key={meeting.id}>
                <div className="meeting-icon">
                    <i className="fa-regular fa-calendar-check"></i>
                </div>
                <div className="meeting-info">
                    <h3>{meeting.title || "Meeting"}</h3>
                    <p>{meeting.date} {meeting.time || ""}</p>
                    <p>{meeting.agenda || ""}</p>
                </div>
            </article>
        ));
    }

    if (!listedMeetings.length) {
        return (
            <div className="empty-state">
                <i className="fa-regular fa-calendar"></i>
                <p>No meetings found.</p>
            </div>
        );
    }

    return listedMeetings.map((meeting) => {
        const project = projectForMeeting(meeting);
        const status = effectiveMeetingStatus(meeting);
        const date = meeting.date || "Date not set";
        const time = meeting.time || "";
        const duration = Number(meeting.duration || 30);

        return (
            <article className="meeting-card" key={meeting.id}>
                <div className="meeting-icon">
                    <i className="fa-regular fa-calendar-check"></i>
                </div>
                <div className="meeting-info">
                    <h3>{meeting.title || "Meeting"}</h3>
                    <p>{project ? projectName(project) : meeting.projectName || "Project"}</p>
                    <p>
                        <i className="fa-regular fa-clock"></i>
                        {" "}{date}{" "}{time}{" "}· {duration} minutes
                    </p>
                    <p>{meeting.agenda || ""}</p>
                    {meeting.link ? (
                        <p>
                            <a href={meeting.link} target="_blank" rel="noopener noreferrer">
                                Join Meeting
                            </a>
                        </p>
                    ) : null}
                    <span className={`meeting-status ${status}`}>{status}</span>
                </div>
            </article>
        );
    });
}
