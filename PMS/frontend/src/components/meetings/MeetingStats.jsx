export default function MeetingStats({ stats }) {
    return (
        <section className="stats-grid">
            <article className="stat-card">
                <span>Total Meetings</span>
                <strong id="totalMeetings">{stats.total}</strong>
            </article>
            <article className="stat-card">
                <span>Upcoming Meetings</span>
                <strong id="upcomingMeetings">{stats.upcoming}</strong>
            </article>
            <article className="stat-card">
                <span>Completed Meetings</span>
                <strong id="completedMeetings">{stats.completed}</strong>
            </article>
            <article className="stat-card">
                <span>Pending Requests</span>
                <strong id="pendingRequests">{stats.pending}</strong>
            </article>
        </section>
    );
}
