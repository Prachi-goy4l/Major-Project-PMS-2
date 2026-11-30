export default function NotesStats({ stats }) {
    return (
        <section className="stats-grid">
            <article className="stat-card">
                <span>Total Notes</span>
                <h2 id="totalNotes">{stats.total}</h2>
            </article>
            <article className="stat-card">
                <span>Pinned Notes</span>
                <h2 id="pinnedNotes">{stats.pinned}</h2>
            </article>
            <article className="stat-card">
                <span>Project Members</span>
                <h2 id="projectMembers">{stats.members}</h2>
            </article>
            <article className="stat-card">
                <span>My Notes</span>
                <h2 id="myNotes">{stats.mine}</h2>
            </article>
        </section>
    );
}
