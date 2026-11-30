export default function TeamHeader({ workspaceProjectId, isManager, onAdd }) {
    return (
        <header className="team-header">
            <div>
                <h1>Team Members</h1>
                <p id="teamScopeDescription">
                    {workspaceProjectId
                        ? "Team members assigned to this project."
                        : "Manage team members and view their project assignments."}
                </p>
            </div>
            {isManager && (
                <button
                    type="button"
                    id="addTeamMemberBtn"
                    className="add-team-btn"
                    onClick={onAdd}
                >
                    <i className="fa-solid fa-plus"></i> Add Team Member
                </button>
            )}
        </header>
    );
}
