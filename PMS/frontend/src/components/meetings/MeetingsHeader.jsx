export default function MeetingsHeader({
    noUser,
    isManager,
    openRequestModal,
    openScheduleModal
}) {
    return (
        <header className="page-heading">
            <div>
                <h1>Meetings</h1>
                <p>Schedule meetings and manage meeting requests.</p>
            </div>
            <div className="heading-actions">
                <button
                    type="button"
                    id="requestMeetingBtn"
                    className="btn btn-secondary"
                    hidden={noUser}
                    onClick={openRequestModal}
                >
                    <i className="fa-regular fa-message"></i>
                    Request Meeting
                </button>
                <button
                    type="button"
                    id="scheduleMeetingBtn"
                    className="btn btn-primary"
                    hidden={noUser || !isManager()}
                    onClick={openScheduleModal}
                >
                    <i className="fa-regular fa-calendar-plus"></i>
                    Schedule Meeting
                </button>
            </div>
        </header>
    );
}
