import { Link } from "../../utils/router";
import PMS from "../../utils/pms";
import { formatDate, STATUS_CLASSES } from "./projectUtils";

function MetaItem({ icon, label, value }) {
    return (
        <div className="project-meta-item">
            <i className={`fa-regular ${icon}`} aria-hidden="true"></i>
            <div className="project-meta-copy">
                <strong>{label}</strong>
                <span>{value}</span>
            </div>
        </div>
    );
}

function ProjectCard({ project, manager, teamMembers, onEdit, onDelete }) {
    const assignedMemberCount = teamMembers.filter((member) =>
        Array.isArray(member.projectIds)
            ? member.projectIds.map(String).includes(String(project.id))
            : String(member.projectId || "") === String(project.id)
    ).length;
    const teamLabel = assignedMemberCount
        ? `${assignedMemberCount} member${assignedMemberCount === 1 ? "" : "s"}`
        : project.members || "Not assigned";

    return (
        <article className="project-card">
            <div className="project-card-top">
                <span className={`project-status ${STATUS_CLASSES[project.status] || "not-started"}`}>
                    {project.status || "Not Started"}
                </span>
                <div className="project-card-actions">
                    {manager && (
                        <>
                            <button
                                type="button"
                                className="project-action-btn"
                                aria-label={`Edit ${project.projectName}`}
                                title={`Edit ${project.projectName}`}
                                onClick={() => onEdit(project)}
                            >
                                <i className="fa-solid fa-pen" aria-hidden="true"></i>
                            </button>
                            <button
                                type="button"
                                className="project-action-btn delete"
                                aria-label={`Delete ${project.projectName}`}
                                title={`Delete ${project.projectName}`}
                                onClick={() => onDelete(project)}
                            >
                                <i className="fa-solid fa-trash" aria-hidden="true"></i>
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="project-card-title-row">
                <span className="project-card-icon">
                    <i className="fa-solid fa-folder-open" aria-hidden="true"></i>
                </span>
                <h2 className="project-card-title">{project.projectName || "Untitled project"}</h2>
            </div>

            <p className="project-card-description">{project.description || "No description provided."}</p>
            <hr className="project-card-divider" />

            <div className="project-card-footer">
                <MetaItem
                    icon="fa-calendar"
                    label="Timeline"
                    value={`${formatDate(project.startDate)} – ${formatDate(project.deadline)}`}
                />
                <MetaItem icon="fa-users" label="Team" value={teamLabel} />
            </div>

            <Link className="project-open-workspace" to={PMS.urlForPage("project-dashboard.html", project.id)}>
                Open project workspace
                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </Link>
        </article>
    );
}

export default function ProjectGrid({
    loadError,
    onRetry,
    projects,
    hasAccessibleProjects,
    manager,
    teamMembers,
    onEdit,
    onDelete
}) {
    if (loadError) {
        return (
            <div className="project-empty-state">
                <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                <strong>Projects couldn't be loaded</strong>
                <p>Check that JSON Server is running, then try again.</p>
                <button className="add-project-btn" type="button" onClick={onRetry}>Try again</button>
            </div>
        );
    }

    if (projects.length === 0) {
        const title = hasAccessibleProjects ? "No matching projects" : "No projects assigned";
        const message = hasAccessibleProjects
            ? "Try another search or choose a different status filter."
            : manager
                ? "Add a project to start organizing your team's work."
                : "Ask your Manager to assign you to a project.";
        return (
            <div className="project-empty-state">
                <i className="fa-regular fa-folder-open" aria-hidden="true"></i>
                <strong>{title}</strong>
                <p>{message}</p>
            </div>
        );
    }

    return projects.map((project) => (
        <ProjectCard
            key={project.id}
            project={project}
            manager={manager}
            teamMembers={teamMembers}
            onEdit={onEdit}
            onDelete={onDelete}
        />
    ));
}
