import { useState, useEffect, useRef, useCallback } from "react";
import Layout from "../components/Layout";
import ProjectGrid from "../components/projects/ProjectGrid";
import ProjectModal from "../components/projects/ProjectModal";
import ProjectsHeader from "../components/projects/ProjectsHeader";
import ProjectsToolbar from "../components/projects/ProjectsToolbar";
import { EMPTY_FORM } from "../components/projects/projectUtils";
import "../styles/projects.css";
import PMS from "../utils/pms";

const API_URL = "http://localhost:3000/projects";
const USERS_API_URL = "http://localhost:3000/users";
const TEAM_MEMBERS_API_URL = "http://localhost:3000/teamMembers";

export default function Projects() {
    useEffect(() => {
        document.title = "Project Management";
    }, []);

    const [currentUser] = useState(() => PMS.getSignedInUser());
    const manager = PMS.isManager(currentUser);

    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [loadError, setLoadError] = useState(false);
    const [activeStatus, setActiveStatus] = useState("all");
    const [searchText, setSearchText] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editProjectId, setEditProjectId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [accessUser, setAccessUser] = useState(currentUser);
    const projectNameRef = useRef(null);
    const userRef = useRef(currentUser);

    const loadProjects = useCallback(async function loadProjects() {
        try {
            const refreshedUser = await PMS.refreshCurrentUser();
            if (refreshedUser) {
                userRef.current = { ...userRef.current, ...refreshedUser };
            }
            const isManager = PMS.isManager(userRef.current);
            const [projectRecords, userRecords, memberRecords] = await Promise.all([
                PMS.fetchCollection("projects"),
                isManager ? PMS.fetchCollection("users") : Promise.resolve([]),
                PMS.fetchCollection("teamMembers")
            ]);
            setProjects(projectRecords);
            setUsers(userRecords);
            setTeamMembers(memberRecords);
            setLoadError(false);
            setAccessUser(userRef.current);
        } catch (error) {
            console.error("Unable to load projects:", error);
            setLoadError(true);
        }
    }, []);

    useEffect(() => {
        if (currentUser) {
            loadProjects();
        }
    }, [currentUser, loadProjects]);

    useEffect(() => {
        document.body.style.overflow = modalOpen ? "hidden" : "";
        if (modalOpen && projectNameRef.current) {
            projectNameRef.current.focus();
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [modalOpen]);

    const closeModal = useCallback(function closeModal() {
        setModalOpen(false);
        setForm(EMPTY_FORM);
        setEditProjectId(null);
    }, []);

    useEffect(() => {
        function onKeyDown(event) {
            if (event.key === "Escape" && modalOpen) {
                closeModal();
            }
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [modalOpen, closeModal]);

    if (!currentUser) {
        return null;
    }

    function getAssignedEmployeeIds(project) {
        const projectId = String(project.id);
        return users
            .filter((user) => user.role === "Employee" &&
                Array.isArray(user.projectIds) &&
                user.projectIds.map(String).includes(projectId))
            .map((user) => String(user.id));
    }

    function openModal(project) {
        if (!manager) {
            return;
        }

        if (project) {
            setEditProjectId(project.id);
            setForm({
                projectName: project.projectName || "",
                members: project.members || "",
                description: project.description || "",
                startDate: project.startDate || "",
                deadline: project.deadline || "",
                status: project.status || "",
                assignedUserIds: getAssignedEmployeeIds(project)
            });
        } else {
            setEditProjectId(null);
            setForm(EMPTY_FORM);
        }

        setModalOpen(true);
    }

    async function deleteProject(project) {
        if (!window.confirm(`Delete "${project.projectName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${project.id}`, { method: "DELETE" });
            if (!response.ok) {
                throw new Error(`Unable to delete project (${response.status})`);
            }

            setProjects((items) => items.filter((item) => item.id !== project.id));
        } catch (error) {
            console.error("Unable to delete project:", error);
            window.alert("Unable to delete project. Please try again.");
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!manager) {
            return;
        }

        const project = {
            projectName: form.projectName.trim(),
            members: form.members.trim(),
            description: form.description.trim(),
            startDate: form.startDate,
            deadline: form.deadline,
            status: form.status,
            assignedUserIds: form.assignedUserIds.filter(Boolean)
        };

        if (project.deadline < project.startDate) {
            window.alert("Deadline cannot be before the start date.");
            return;
        }

        setSaving(true);
        let savedEditId = editProjectId;

        try {
            const isEditing = savedEditId !== null;
            const response = await fetch(
                isEditing ? `${API_URL}/${encodeURIComponent(savedEditId)}` : API_URL,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(project)
                }
            );

            if (!response.ok) {
                throw new Error(`Unable to ${isEditing ? "update" : "add"} project (${response.status})`);
            }

            if (!isEditing) {
                const newProject = await response.json();
                savedEditId = newProject.id;
            }

            const savedProjectId = String(savedEditId);
            const selectedEmployeeIds = new Set(project.assignedUserIds);
            const latestTeamMembers = await PMS.fetchCollection("teamMembers");
            const assignmentResults = await Promise.allSettled(
                users.filter((user) => user.role === "Employee").map(async function (user) {
                    const existingIds = Array.isArray(user.projectIds)
                        ? user.projectIds.map(String)
                        : [];
                    const nextIds = selectedEmployeeIds.has(String(user.id))
                        ? Array.from(new Set([...existingIds, savedProjectId]))
                        : existingIds.filter((id) => id !== savedProjectId);
                    if (JSON.stringify(existingIds) !== JSON.stringify(nextIds)) {
                        const updateResponse = await fetch(
                            `${USERS_API_URL}/${encodeURIComponent(user.id)}`,
                            {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ projectIds: nextIds })
                            }
                        );
                        if (!updateResponse.ok) {
                            throw new Error(`Unable to update project access for ${user.email}`);
                        }
                    }
                    user.projectIds = nextIds;

                    const existingMember = latestTeamMembers.find((member) =>
                        String(member.userId || "") === String(user.id) ||
                        String(member.email || "").toLowerCase() === String(user.email || "").toLowerCase()
                    );
                    if (existingMember) {
                        const memberIds = new Set(
                            Array.isArray(existingMember.projectIds)
                                ? existingMember.projectIds.map(String)
                                : existingMember.projectId
                                    ? [String(existingMember.projectId)]
                                    : []
                        );
                        if (selectedEmployeeIds.has(String(user.id))) {
                            memberIds.add(savedProjectId);
                        } else {
                            memberIds.delete(savedProjectId);
                        }
                        const memberResponse = await fetch(
                            `${TEAM_MEMBERS_API_URL}/${encodeURIComponent(existingMember.id)}`,
                            {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    userId: String(user.id),
                                    projectIds: Array.from(memberIds),
                                    projectId: memberIds.has(savedProjectId)
                                        ? savedProjectId
                                        : Array.from(memberIds)[0] || ""
                                })
                            }
                        );
                        if (!memberResponse.ok) {
                            throw new Error(`Unable to update team membership for ${user.email}`);
                        }
                        existingMember.projectIds = Array.from(memberIds);
                    } else if (selectedEmployeeIds.has(String(user.id))) {
                        const memberResponse = await fetch(TEAM_MEMBERS_API_URL, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                userId: String(user.id),
                                name: user.name || user.email,
                                email: user.email || "",
                                role: "Employee",
                                department: "",
                                projectName: project.projectName,
                                project: project.projectName,
                                projectId: savedProjectId,
                                projectIds: [savedProjectId]
                            })
                        });
                        if (!memberResponse.ok) {
                            throw new Error(`Unable to add ${user.email} to the project team`);
                        }
                    }
                })
            );
            const failedAssignments = assignmentResults.filter((result) => result.status === "rejected");
            if (failedAssignments.length) {
                console.error("Some employee project assignments were not saved:", failedAssignments);
                window.alert("Project details were saved, but some employee access assignments failed. Reopen the project and try again.");
            }

            closeModal();
            await loadProjects();
        } catch (error) {
            console.error("Unable to save project:", error);
            window.alert("Unable to save project. Please make sure JSON Server is running.");
        } finally {
            setSaving(false);
        }
    }

    function updateField(name, value) {
        setForm((current) => ({ ...current, [name]: value }));
    }

    const searchTerm = searchText.trim().toLocaleLowerCase();
    const accessibleProjects = PMS.accessibleProjects(projects, accessUser || currentUser);
    const visibleProjects = accessibleProjects.filter(function (project) {
        const matchesStatus = activeStatus === "all" || project.status === activeStatus;
        const searchableText = [
            project.projectName,
            project.description,
            project.members,
            project.status,
            project.startDate,
            project.deadline
        ].filter(Boolean).join(" ").toLocaleLowerCase();

        return matchesStatus && searchableText.includes(searchTerm);
    });

    const employees = users.filter((user) => user.role === "Employee");
    const isEditing = editProjectId !== null;

    return (
        <Layout activePage="projects">
            <main className="container">
                <section className="projects-page" aria-labelledby="projects-title">
                    <ProjectsHeader manager={manager} onAdd={() => openModal(null)} />
                    <ProjectsToolbar
                        activeStatus={activeStatus}
                        onStatusChange={setActiveStatus}
                        projectCount={accessibleProjects.length}
                        searchText={searchText}
                        onSearchChange={setSearchText}
                    />
                    <section className="project-grid" id="projectGrid" aria-label="Projects" aria-live="polite">
                        <ProjectGrid
                            loadError={loadError}
                            onRetry={loadProjects}
                            projects={visibleProjects}
                            hasAccessibleProjects={accessibleProjects.length > 0}
                            manager={manager}
                            teamMembers={teamMembers}
                            onEdit={openModal}
                            onDelete={deleteProject}
                        />
                    </section>
                </section>
            </main>
            <ProjectModal
                modalOpen={modalOpen}
                isEditing={isEditing}
                form={form}
                manager={manager}
                employees={employees}
                saving={saving}
                projectNameRef={projectNameRef}
                onClose={closeModal}
                onSubmit={handleSubmit}
                onFieldChange={updateField}
            />
        </Layout>
    );
}
