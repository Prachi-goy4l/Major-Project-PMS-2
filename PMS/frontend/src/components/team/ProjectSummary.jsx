import { getProjectName } from "./teamUtils";

export default function ProjectSummary({ status, selectedProject, memberCount }) {
    let summaryName = "Select a project";
    let summaryDescription = "Choose a project from the dropdown to view its team.";

    if (status === "error") {
        summaryName = "Unable to load data";
        summaryDescription = "Check JSON Server and the browser console.";
    } else if (selectedProject) {
        summaryName = getProjectName(selectedProject) || "Unnamed Project";
        summaryDescription = selectedProject.description ||
            selectedProject.details ||
            "Team members assigned to this project are listed below.";
    }

    return (
        <div className="selected-project-summary">
            <div className="summary-icon"><i className="fa-solid fa-folder-open"></i></div>
            <div className="summary-copy">
                <h2 id="selectedProjectName">{summaryName}</h2>
                <p id="selectedProjectDescription">{summaryDescription}</p>
            </div>
            <div className="summary-count">
                <strong id="memberCount">{memberCount}</strong>
                <span>Team Members</span>
            </div>
        </div>
    );
}
