import { getInitials, getProjectName } from "./teamUtils";

function EmptyState({ icon, title, text }) {
    return (
        <div className="empty-state">
            <div className="empty-state-icon"><i className={`fa-solid ${icon}`}></i></div>
            <h3>{title}</h3>
            <p>{text}</p>
        </div>
    );
}

export default function MembersSection({
    status,
    projects,
    selectedProject,
    projectMembers,
    isManager,
    editMember,
    deleteMember
}) {
    let subtitle = "Select a project to see its team members.";
    let content;

    if (status === "error") {
        subtitle = "Team data could not be loaded.";
        content = (
            <EmptyState
                icon="fa-triangle-exclamation"
                title="Could not load team data"
                text="Make sure JSON Server is running at localhost:3000 and that your db.json contains projects and teamMembers."
            />
        );
    } else if (status === "ready" && !selectedProject && projects.length === 0) {
        content = (
            <EmptyState icon="fa-folder-open" title="No projects found"
                text="Add a project before assigning team members." />
        );
    } else if (!selectedProject) {
        content = (
            <EmptyState icon="fa-people-group" title="Choose a project"
                text="Team members assigned to your selected project will appear here." />
        );
    } else if (projectMembers.length === 0) {
        subtitle = `Showing team members assigned to ${getProjectName(selectedProject)}.`;
        content = (
            <EmptyState icon="fa-users" title="No team members yet"
                text={'There are no members assigned to this project. Use "Add Team Member" to add someone.'} />
        );
    } else {
        subtitle = `Showing team members assigned to ${getProjectName(selectedProject)}.`;
        content = projectMembers.map((member, index) => {
            const name = member.name || "Unnamed Member";
            return (
                <article className="member-card" key={member.id}>
                    <div className={`member-avatar avatar-${index % 4}`}>{getInitials(name)}</div>
                    <div className="member-info">
                        <h3>{name}</h3>
                        <p>{member.department || "Department not specified"}</p>
                        <p className="member-email">{member.email || "No email provided"}</p>
                    </div>
                    <span className="member-role">{member.role || "Team Member"}</span>
                    {isManager && (
                        <div className="member-actions">
                            <button type="button" className="edit-member-btn" title="Edit member"
                                aria-label="Edit member" onClick={() => editMember(member.id)}>
                                <i className="fa-solid fa-pen"></i>
                            </button>
                            <button type="button" className="delete-member-btn" title="Remove member"
                                aria-label="Remove member" onClick={() => deleteMember(member.id)}>
                                <i className="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    )}
                </article>
            );
        });
    }

    return (
        <section className="members-section">
            <div className="members-section-heading">
                <div>
                    <h2>Project Team</h2>
                    <p id="membersSubtitle">{subtitle}</p>
                </div>
                <span className="live-label"><span></span> Live List</span>
            </div>
            <div id="membersContainer" className="members-grid">{content}</div>
            <div id="searchEmptyState" className="empty-state search-empty" hidden>
                <div className="empty-state-icon"><i className="fa-solid fa-magnifying-glass"></i></div>
                <h3>No matching team members</h3>
                <p>Try another name, email, role or department.</p>
            </div>
        </section>
    );
}
