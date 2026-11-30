import { useEffect, useState } from "react";
import PMS from "../../utils/pms";

export function getTaskStatusCounts(tasks) {
    return {
        totalTasks: tasks.length,
        completed: tasks.filter((task) => task.status === "Completed").length,
        todo: tasks.filter((task) => task.status === "To Do" || task.status === "Pending").length,
        inProgress: tasks.filter((task) => task.status === "In Progress").length
    };
}

export default function useDashboardData(loadData, options = {}) {
    const [user] = useState(() => PMS.getSignedInUser());
    const [state, setState] = useState({ status: "loading", data: null });
    const {
        enabled = true,
        errorMessage = "Unable to load dashboard data.",
        showErrorAlert = false
    } = options;

    useEffect(() => {
        if (!user || !enabled) {
            return undefined;
        }

        let cancelled = false;

        (async function load() {
            try {
                const refreshedUser = await PMS.refreshCurrentUser();
                const currentUser = refreshedUser ? { ...user, ...refreshedUser } : user;
                const [allProjects, allTasks, allTeamMembers] = await Promise.all([
                    PMS.fetchCollection("projects"),
                    PMS.fetchCollection("tasks"),
                    PMS.fetchCollection("teamMembers")
                ]);

                const data = await loadData({
                    user: currentUser,
                    projects: allProjects,
                    tasks: allTasks,
                    teamMembers: allTeamMembers
                });

                if (!cancelled) {
                    setState({ status: "ready", data });
                }
            } catch (error) {
                console.error(errorMessage, error);
                if (!cancelled) {
                    setState({ status: "error", data: null });
                    if (showErrorAlert) {
                        window.alert("Unable to load dashboard data. Please make sure JSON Server is running.");
                    }
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [user, enabled, loadData, errorMessage, showErrorAlert]);

    return { user, state };
}
