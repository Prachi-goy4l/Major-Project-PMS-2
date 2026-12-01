export default function ScheduleMeetingModal({
    open,
    close,
    schedule,
    scheduleField,
    scheduleProjectChange,
    permitted,
    permittedValue,
    attendeeCandidates,
    nameOf,
    emailOf,
    idOf,
    projectId,
    projectName,
    scheduleMessage,
    scheduleBusy,
    handleSchedule
}) {
    return (
        <div className="modal" id="scheduleModal" hidden={!open} aria-hidden={open ? "false" : "true"}>
            <div className="modal-backdrop" onClick={close}></div>
            <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="scheduleModalTitle">
                <button type="button" className="modal-close" aria-label="Close" onClick={close}>
                    <i className="fa-solid fa-xmark"></i>
                </button>
                <h2 id="scheduleModalTitle">Schedule Meeting</h2>
                <p className="muted">Enter the meeting details below.</p>
                <form id="scheduleForm" onSubmit={handleSchedule}>
                    <label className="field-label" htmlFor="meetingTitle">Meeting Title</label>
                    <input type="text" id="meetingTitle" required placeholder="Enter meeting title"
                        value={schedule.title} onChange={(event) => scheduleField("title", event.target.value)} />

                    <label className="field-label" htmlFor="meetingProject">Project</label>
                    <select id="meetingProject" required
                        value={permittedValue(schedule.project)}
                        onChange={(event) => scheduleProjectChange(event.target.value)}>
                        <option value="">Choose a project</option>
                        {permitted.map((project) => (
                            <option key={projectId(project)} value={projectId(project)}>
                                {projectName(project)}
                            </option>
                        ))}
                    </select>

                    <label className="field-label" htmlFor="meetingAttendees">Attendees</label>
                    <select id="meetingAttendees" multiple required size={4}
                        aria-describedby="attendeeHelp" value={schedule.attendees}
                        onChange={(event) =>
                            scheduleField("attendees",
                                Array.from(event.target.selectedOptions).map((option) => option.value))
                        }>
                        {attendeeCandidates.map((user) => {
                            const value = emailOf(user) || idOf(user);
                            return (
                                <option key={value} value={value}>
                                    {`${nameOf(user)}${user.email ? ` (${user.email})` : ""}`}
                                </option>
                            );
                        })}
                    </select>
                    <small id="attendeeHelp">
                        Hold Ctrl (Windows) or Command (Mac) to select multiple attendees.
                    </small>

                    <div className="form-row">
                        <div>
                            <label className="field-label" htmlFor="meetingDate">Date</label>
                            <input type="date" id="meetingDate" required value={schedule.date}
                                onChange={(event) => scheduleField("date", event.target.value)} />
                        </div>
                        <div>
                            <label className="field-label" htmlFor="meetingTime">Time</label>
                            <input type="time" id="meetingTime" required value={schedule.time}
                                onChange={(event) => scheduleField("time", event.target.value)} />
                        </div>
                    </div>

                    <label className="field-label" htmlFor="meetingDuration">Duration</label>
                    <select id="meetingDuration" value={schedule.duration}
                        onChange={(event) => scheduleField("duration", event.target.value)}>
                        <option value="15">15 minutes</option>
                        <option value="30">30 minutes</option>
                        <option value="45">45 minutes</option>
                        <option value="60">1 hour</option>
                        <option value="90">1.5 hours</option>
                        <option value="120">2 hours</option>
                    </select>

                    <label className="field-label" htmlFor="meetingAgenda">Agenda</label>
                    <textarea id="meetingAgenda" rows="3" placeholder="Meeting agenda"
                        value={schedule.agenda}
                        onChange={(event) => scheduleField("agenda", event.target.value)}></textarea>

                    <label className="field-label" htmlFor="meetingLink">Meeting Link (optional)</label>
                    <input type="url" id="meetingLink" placeholder="https://..." value={schedule.link}
                        onChange={(event) => scheduleField("link", event.target.value)} />

                    <p id="scheduleFormMessage"
                        className={`form-message${scheduleMessage && scheduleMessage.error ? " error" : ""}`}
                        role="alert" hidden={!scheduleMessage}>
                        {scheduleMessage ? scheduleMessage.text : ""}
                    </p>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={close}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={scheduleBusy}>
                            <i className="fa-regular fa-calendar-check"></i>
                            Schedule Meeting
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
