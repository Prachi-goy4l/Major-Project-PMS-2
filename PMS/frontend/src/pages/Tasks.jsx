import { useState, useEffect, useCallback, useMemo } from "react";
import Layout from "../components/Layout";
import TaskModal from "../components/tasks/TaskModal";
import CompletedTasks from "../components/tasks/CompletedTasks";
import TaskCalendar from "../components/tasks/TaskCalendar";
import TaskTable from "../components/tasks/TaskTable";
import { canUpdateTask } from "../components/tasks/taskUtils";
import PMS from "../utils/pms";
import axios from "axios";

const API_URL = "https://worksphere-backend.onrender.com";

const EMPTY_FORM = {
    taskName: "",
    taskDescription: "",
    taskProject: "",
    assignedTo: "",
    priority: "",
    deadline: "",
    status: ""
};

export default function Tasks() {
    useEffect(() => {
        document.title = "Task Management";
    }, []);

    const [user] = useState(() => PMS.getSignedInUser());
    const workspaceProjectId = PMS.projectIdFromUrl() || "";
    const manager = !user || PMS.isManager(user);
    const [store, setStore] = useState({
        projects: [],
        tasks: [],
        teamMembers: []
    });
    const { projects, tasks, teamMembers } = store;
    const [searchValue, setSearchValue] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editTaskId, setEditTaskId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [selectedAssignee, setSelectedAssignee] = useState("");

    useEffect(() => {
        let active = true;

        async function loadTasks() {
            try {
                const [projectRecords, taskRecords, memberRecords] = await Promise.all([
                    PMS.fetchCollection("projects"),
                    PMS.fetchCollection("tasks"),
                    PMS.fetchCollection("teamMembers")
                ]);
                if (!active) {
                    return;
                }

                const projectsForUser = PMS.accessibleProjects(projectRecords, user);
                const allowedProjectIds = new Set(projectsForUser.map((project) => String(project.id)));
                setStore({
                    projects: projectsForUser,
                    tasks: taskRecords.filter((task) => allowedProjectIds.has(String(task.projectId))),
                    teamMembers: memberRecords.filter((member) =>
                        Array.isArray(member.projectIds) &&
                        member.projectIds.some((id) => allowedProjectIds.has(String(id)))
                    )
                });
            } catch (error) {
                console.error("Unable to load tasks:", error);
                if (active) {
                    alert("Unable to load tasks. Make sure the backend is running.");
                }
            }
        }

        if (user) {
            loadTasks();
        }
        return () => {
            active = false;
        };
    }, [user]);

    const projectById = useMemo(
        () => new Map(projects.map((project) => [String(project.id), project])),
        [projects]
    );

    const visibleTasks = tasks.filter((task) => {
        const searchTerm = searchValue.trim().toLocaleLowerCase();
        const text = [
            task.taskName,
            task.description,
            task.assignedTo,
            task.priority,
            task.status,
            task.deadline
        ].join(" ").toLocaleLowerCase();
        return (!searchTerm || text.includes(searchTerm)) &&
            (!workspaceProjectId || String(task.projectId) === workspaceProjectId);
    });
    const scopedTasks = workspaceProjectId
        ? tasks.filter((task) => String(task.projectId) === workspaceProjectId)
        : tasks;

    const activeProjectId = workspaceProjectId || form.taskProject;
    const projectMembers = activeProjectId
        ? teamMembers.filter((member) =>
            Array.isArray(member.projectIds) && member.projectIds.map(String).includes(activeProjectId))
        : [];
    const workspaceProjectName = projectById.get(workspaceProjectId)?.projectName;

    function updateTasks(update) {
        setStore((current) => ({
            ...current,
            tasks: update(current.tasks)
        }));
    }

    const closeModal = useCallback(function closeModal() {
        setModalOpen(false);
        setForm(EMPTY_FORM);
        setSelectedAssignee("");
        setEditTaskId(null);
    }, []);

    function updateField(name, value) {
        setForm((current) => ({ ...current, [name]: value }));
    }

    function handleProjectChange(projectId) {
        setSelectedAssignee("");
        setForm((current) => ({
            ...current,
            taskProject: projectId,
            assignedTo: ""
        }));
    }

    function openAddModal() {
        if (!manager) {
            return;
        }
        setEditTaskId(null);
        setForm(EMPTY_FORM);
        setSelectedAssignee("");
        setModalOpen(true);
    }

    function openEditModal(id) {
        if (!manager) {
            return;
        }
        const task = tasks.find((item) => String(item.id) === String(id));
        if (!task) {
            return;
        }

        setForm({
            taskName: task.taskName || "",
            taskDescription: task.description || "",
            taskProject: String(task.projectId),
            assignedTo: task.assignedTo || "",
            priority: task.priority || "",
            deadline: task.deadline || "",
            status: task.status || ""
        });
        setSelectedAssignee(task.assignedTo || "");
        setEditTaskId(id);
        setModalOpen(true);
    }

    function deleteTask(id) {
        if (!manager || !confirm("Are you sure you want to delete this task?")) {
            return;
        }
        updateTasks((items) => items.filter((task) => String(task.id) !== String(id)));
        alert("Task deleted successfully!");
    }

    async function updateTaskStatus(task, nextStatus) {
        if (manager) {
            return;
        }
        if (!canUpdateTask(task, user, teamMembers)) {
            return false;
        }
        try {
            const response = await axios.patch(
                `${API_URL}/tasks/${encodeURIComponent(task.id)}`,
                { status: nextStatus }
            );
            const savedTask = response.data;
            updateTasks((items) => items.map((item) =>
                String(item.id) === String(task.id)
                    ? { ...item, ...(savedTask && typeof savedTask === "object" ? savedTask : { status: nextStatus }) }
                    : item
            ));
            return true;
        } catch (error) {
            console.error("Unable to update task status:", error);
            alert("Unable to update task status. Please try again.");
            return false;
        }
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (!manager) {
            return;
        }

        const taskProjectId = workspaceProjectId || form.taskProject;
        const assignedMember = teamMembers.find((member) =>
            member.name === form.assignedTo &&
            Array.isArray(member.projectIds) &&
            member.projectIds.map(String).includes(String(taskProjectId))
        );
        const taskData = {
            taskName: form.taskName.trim(),
            description: form.taskDescription.trim(),
            assignedTo: form.assignedTo,
            assignedToUserId: assignedMember?.userId || "",
            projectId: String(taskProjectId),
            priority: form.priority,
            deadline: form.deadline,
            status: form.status
        };

        if (Object.values(taskData).some((value) => value === "")) {
            alert("Please fill all fields.");
            return;
        }

        if (editTaskId === null) {
            const nextId = store.tasks.reduce((highest, task) => Math.max(highest, Number(task.id) || 0), 0) + 1;
            updateTasks((items) => [...items, { id: nextId, ...taskData }]);
            alert("Task added successfully!");
        } else {
            updateTasks((items) => items.map((task) =>
                String(task.id) === String(editTaskId) ? { id: editTaskId, ...taskData } : task
            ));
            alert("Task updated successfully!");
        }
        closeModal();
    }

    return (
        <Layout activePage="tasks">
            <main className="tasks-page">
                <header className="tasks-page-heading">
                    <div>
                        <span className="tasks-eyebrow">WORKSPACE</span>
                        <h1>Tasks</h1>
                        <p id="taskScopeDescription">
                            {workspaceProjectId && projects.length > 0
                                ? `Tasks and deadlines for ${workspaceProjectName || "this project"}.`
                                : "Keep track of your work, deadlines, and completed tasks."}
                        </p>
                    </div>
                    <button
                        type="button"
                        id="openTaskModal"
                        className="tasks-add-button"
                        hidden={!manager}
                        style={manager ? undefined : { display: "none" }}
                        disabled={manager && projects.length === 0}
                        onClick={openAddModal}
                    >
                        <i className="fa-solid fa-plus" aria-hidden="true"></i>
                        Add task
                    </button>
                </header>

                <TaskTable
                    tasks={visibleTasks}
                    allTasks={scopedTasks}
                    projectById={projectById}
                    manager={manager}
                    user={user}
                    teamMembers={teamMembers}
                    searchValue={searchValue}
                    onSearchChange={setSearchValue}
                    onEdit={openEditModal}
                    onDelete={deleteTask}
                    onStatusChange={updateTaskStatus}
                />
                <TaskCalendar tasks={visibleTasks} />
                <CompletedTasks
                    tasks={visibleTasks}
                    projectById={projectById}
                    manager={manager}
                    user={user}
                    teamMembers={teamMembers}
                    onEdit={openEditModal}
                    onDelete={deleteTask}
                    onStatusChange={updateTaskStatus}
                />
            </main>

            <TaskModal
                isOpen={modalOpen}
                isEditing={editTaskId !== null}
                form={form}
                projects={projects}
                projectMembers={projectMembers}
                selectedAssignee={selectedAssignee}
                workspaceProjectId={workspaceProjectId}
                workspaceProjectName={workspaceProjectName}
                manager={manager}
                onClose={closeModal}
                onSubmit={handleSubmit}
                onFieldChange={updateField}
                onProjectChange={handleProjectChange}
            />
        </Layout>
    );
}
