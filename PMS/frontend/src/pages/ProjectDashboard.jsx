import { useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import PMS from "../utils/pms";
import useDashboardData, { getTaskStatusCounts } from "../components/dashboard/useDashboardData";

export default function ProjectDashboard() {
    const navigate = useNavigate();
    const projectId = PMS.projectIdFromUrl();
    const loadProject = useCallback(async ({ user: currentUser, projects, tasks, teamMembers }) => {
        if (!projectId) {
            navigate("/projects", { replace: true });
            return null;
        }

        const project = projects.find((item) => String(item.id) === projectId);
        if (!PMS.canAccessProject(project, currentUser)) {
            navigate("/projects", { replace: true });
            return null;
        }

        const projectTasks = tasks.filter((task) => String(task.projectId) === projectId);
        const projectMembers = teamMembers.filter((member) =>
            Array.isArray(member.projectIds) && member.projectIds.map(String).includes(projectId)
        );

        return { project, projectTasks, projectMembers };
    }, [navigate, projectId]);

    const { user, state: loadedState } = useDashboardData(loadProject, {
        errorMessage: "Unable to load project workspace:"
    });
    const state = loadedState.status === "ready" && loadedState.data
        ? { status: "ready", ...loadedState.data }
        : loadedState.status === "error"
            ? { status: "error" }
            : { status: "loading" };

    const pageTitle =
        state.status === "ready"
            ? `${state.project.projectName || "Project"} | Workspace`
            : "Project Workspace";
    useEffect(() => {
        document.title = pageTitle;
    }, [pageTitle]);

    if (!user) {
        return null;
    }

    let name = "Loading project...";
    let description = "";
    let status = "";
    let taskCount = 0;
    let completedCount = 0;
    let activeCount = 0;
    let memberCount = 0;
    let progress = 0;
    let sortedTasks = [];
    let projectMembers = [];
    const ready = state.status === "ready";

    if (ready) {
        const { project, projectTasks } = state;
        const taskCounts = getTaskStatusCounts(projectTasks);
        projectMembers = state.projectMembers;
        taskCount = taskCounts.totalTasks;
        completedCount = taskCounts.completed;
        activeCount = taskCounts.inProgress;
        memberCount = projectMembers.length;
        progress = projectTasks.length ? Math.round((completedCount / projectTasks.length) * 100) : 0;
        name = project.projectName || "Untitled project";
        description = project.description || "Project dashboard and activity.";
        status = project.status || "Not Started";
        sortedTasks = [...projectTasks].sort((first, second) =>
            String(second.deadline || "").localeCompare(String(first.deadline || ""))
        ).slice(0, 5);
    } else if (state.status === "error") {
        name = "Project workspace unavailable";
        description = "Check that JSON Server is running and try again.";
    }

    return (
        <Layout activePage="project-dashboard">
            <main className="workspace-page">
                <header className="workspace-heading">
                    <div className="workspace-heading-icon"><i className="fa-solid fa-folder-open" aria-hidden="true"></i></div>
                    <div>
                        <span className="workspace-eyebrow">PROJECT WORKSPACE</span>
                        <h1 id="projectName">{name}</h1>
                        <p id="projectDescription">{description}</p>
                    </div>
                    <span id="projectStatus" className="workspace-status">{status}</span>
                </header>

                <section className="workspace-stats" aria-label="Project statistics">
                    <article className="workspace-stat">
                        <span className="workspace-stat-icon"><i className="fa-solid fa-list-check" aria-hidden="true"></i></span>
                        <div><strong id="projectTaskCount">{taskCount}</strong><span>Total tasks</span></div>
                    </article>
                    <article className="workspace-stat">
                        <span className="workspace-stat-icon workspace-stat-green"><i className="fa-solid fa-circle-check" aria-hidden="true"></i></span>
                        <div><strong id="projectCompletedCount">{completedCount}</strong><span>Completed</span></div>
                    </article>
                    <article className="workspace-stat">
                        <span className="workspace-stat-icon workspace-stat-blue"><i className="fa-solid fa-spinner" aria-hidden="true"></i></span>
                        <div><strong id="projectActiveCount">{activeCount}</strong><span>In progress</span></div>
                    </article>
                    <article className="workspace-stat">
                        <span className="workspace-stat-icon workspace-stat-purple"><i className="fa-solid fa-users" aria-hidden="true"></i></span>
                        <div><strong id="projectMemberCount">{memberCount}</strong><span>Team members</span></div>
                    </article>
                </section>

                <section className="workspace-panel">
                    <div className="workspace-panel-heading">
                        <div>
                            <h2>Project progress</h2>
                            <p>Completion across this project's tasks.</p>
                        </div>
                        <strong id="projectProgressLabel">{progress}%</strong>
                    </div>
                    <div className="workspace-progress-track" role="progressbar" aria-label="Project task completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow={String(progress)}>
                        <span id="projectProgressBar" style={ready ? { width: `${progress}%` } : undefined}></span>
                    </div>
                </section>

                <div className="workspace-columns">
                    <section className="workspace-panel">
                        <div className="workspace-panel-heading">
                            <div><h2>Recent tasks</h2><p>Latest work in this project.</p></div>
                            <Link id="workspaceTasksLink" to={ready ? PMS.urlForPage("tasks.html", projectId) : "/tasks"}>View tasks <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></Link>
                        </div>
                        <div id="workspaceRecentTasks" className="workspace-list">
                            {ready && (sortedTasks.length === 0 ? (
                                <p className="workspace-empty">No tasks are assigned to this project yet.</p>
                            ) : (
                                sortedTasks.map((task) => (
                                    <div className="workspace-task-row" key={task.id}>
                                        <div>
                                            <strong>{task.taskName || "Untitled task"}</strong>
                                            <span>{`${task.assignedTo || "Unassigned"} · ${task.deadline || "No due date"}`}</span>
                                        </div>
                                        <span className={`workspace-task-status ${task.status === "Completed" ? "is-complete" : ""}`}>
                                            {task.status || "Unknown"}
                                        </span>
                                    </div>
                                ))
                            ))}
                        </div>
                    </section>
                    <section className="workspace-panel">
                        <div className="workspace-panel-heading">
                            <div><h2>Project team</h2><p>People assigned to this project.</p></div>
                            <Link id="workspaceTeamLink" to={ready ? PMS.urlForPage("team.html", projectId) : "/team"}>View team <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></Link>
                        </div>
                        <div id="workspaceMembers" className="workspace-members">
                            {ready && (projectMembers.length === 0 ? (
                                <p className="workspace-empty">No team members are assigned to this project yet.</p>
                            ) : (
                                projectMembers.map((member) => (
                                    <div className="workspace-member" key={member.id}>
                                        <span>{(member.name || "?").trim().charAt(0).toUpperCase()}</span>
                                        <strong>{member.name || "Unnamed member"}</strong>
                                        <small>{member.role || member.department || "Team member"}</small>
                                    </div>
                                ))
                            ))}
                        </div>
                    </section>
                </div>
            </main>
        </Layout>
    );
}
