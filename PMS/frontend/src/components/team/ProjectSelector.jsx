import { getProjectName } from "./teamUtils";

export default function ProjectSelector({
    workspaceProjectId,
    status,
    projects,
    selectedProjectId,
    onChange
}) {
    if (workspaceProjectId) return null;

    const disabled = status === "ready" && projects.length === 0;
    let options;

    if (status === "loading") {
        options = <option value="">Loading projects...</option>;
    } else if (status === "error") {
        options = <option value="">Unable to load projects</option>;
    } else if (projects.length === 0) {
        options = <option value="">No projects available</option>;
    } else {
        options = (
            <>
                <option value="">Select a project...</option>
                {projects.map((project) => (
                    <option key={project.id} value={String(project.id)}>
                        {getProjectName(project) || "Unnamed Project"}
                    </option>
                ))}
            </>
        );
    }

    return (
        <div className="team-toolbar">
            <div className="project-selector">
                <label htmlFor="projectSelect">Select Project</label>
                <div className="select-wrap">
                    <i className="fa-solid fa-folder-open"></i>
                    <select
                        id="projectSelect"
                        disabled={disabled}
                        value={status === "ready" ? selectedProjectId : ""}
                        onChange={(event) => onChange(event.target.value)}
                    >
                        {options}
                    </select>
                </div>
            </div>
        </div>
    );
}
