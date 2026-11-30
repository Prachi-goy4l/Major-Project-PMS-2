export default function ProjectsHeader({ manager, onAdd }) {
    return (
        <header className="projects-heading">
            <div className="projects-heading-copy">
                <span className="projects-heading-icon" aria-hidden="true">
                    <i className="fa-solid fa-folder-open"></i>
                </span>
                <div>
                    <h1 id="projects-title">Projects</h1>
                    <p>
                        {manager
                            ? "Manage and track all your projects in one place."
                            : "Projects assigned to you. Open a project to view its workspace."}
                    </p>
                </div>
            </div>
            <button
                className="add-project-btn"
                id="openProjectModal"
                type="button"
                hidden={!manager}
                style={manager ? undefined : { display: "none" }}
                onClick={onAdd}
            >
                <i className="fa-solid fa-plus" aria-hidden="true"></i>
                New Project
            </button>
        </header>
    );
}
