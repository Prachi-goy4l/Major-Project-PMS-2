import { useCallback, useEffect, useRef, useState } from "react";
import Layout from "../components/Layout";
import PMS from "../utils/pms";
import { navigate } from "../utils/router";
import TeamHeader from "../components/team/TeamHeader";
import ProjectSelector from "../components/team/ProjectSelector";
import ProjectSummary from "../components/team/ProjectSummary";
import MemberForm from "../components/team/MemberForm";
import MembersSection from "../components/team/MembersSection";
import { getMemberProjectName, getMembersForProject, getProjectName } from "../components/team/teamUtils";

const PROJECTS_API = "http://localhost:3000/projects";
const TEAM_MEMBERS_API = "http://localhost:3000/teamMembers";
const USERS_API = "http://localhost:3000/users";
const EMPTY_FORM = { name: "", email: "", department: "", projectName: "", role: "" };

async function sendMember(url, method, data) {
    const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    return response.json();
}

export default function Team() {
    useEffect(() => {
        document.title = "Team Members - Project Management System";
    }, []);

    const [currentUser] = useState(() => PMS.getSignedInUser());
    const isManager = PMS.isManager(currentUser);
    const workspaceProjectId = PMS.projectIdFromUrl() || "";
    const [status, setStatus] = useState("loading");
    const [projects, setProjects] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState("");
    const [editMemberId, setEditMemberId] = useState(null);
    const [formVisible, setFormVisible] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [scrollTick, setScrollTick] = useState(0);
    const [focusTick, setFocusTick] = useState(0);
    const selectedRef = useRef("");
    const userRef = useRef(currentUser);
    const memberFormBoxRef = useRef(null);
    const nameInputRef = useRef(null);
    const projectNameInputRef = useRef(null);

    const chooseProject = useCallback((id) => {
        selectedRef.current = id;
        setSelectedProjectId(id);
    }, []);

    const loadTeamMembers = useCallback(async () => {
        if (!userRef.current) return;
        try {
            const refreshedUser = await PMS.refreshCurrentUser();
            if (refreshedUser) userRef.current = { ...userRef.current, ...refreshedUser };
            const manager = PMS.isManager(userRef.current);
            const [projectsResponse, membersResponse] = await Promise.all([
                fetch(PROJECTS_API),
                fetch(TEAM_MEMBERS_API)
            ]);
            if (!projectsResponse.ok) throw new Error(`Projects API error: ${projectsResponse.status}`);
            if (!membersResponse.ok) throw new Error(`Team Members API error: ${membersResponse.status}`);

            const projectsData = await projectsResponse.json();
            const membersData = await membersResponse.json();
            const usersData = manager ? await PMS.fetchCollection("users") : [];
            if (!Array.isArray(projectsData)) throw new Error("Projects API did not return an array.");
            if (!Array.isArray(membersData)) throw new Error("Team Members API did not return an array.");

            const accessible = PMS.accessibleProjects(projectsData, userRef.current);
            if (workspaceProjectId && !accessible.some((project) => String(project.id) === workspaceProjectId)) {
                navigate("/projects", { replace: true });
                return;
            }

            let selected = workspaceProjectId || selectedRef.current;
            if (selected && !accessible.some((project) => String(project.id) === String(selected))) selected = "";
            if (!selected && accessible.length) selected = String(accessible[0].id);

            setProjects(accessible);
            setTeamMembers(membersData);
            setUsers(usersData);
            chooseProject(selected);
            setStatus("ready");
        } catch (error) {
            console.error("Team loading error:", error);
            setStatus("error");
        }
    }, [workspaceProjectId, chooseProject]);

    useEffect(() => {
        if (currentUser) loadTeamMembers();
    }, [currentUser, loadTeamMembers]);

    useEffect(() => {
        if (scrollTick > 0 && memberFormBoxRef.current) {
            memberFormBoxRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }, [scrollTick]);

    useEffect(() => {
        if (focusTick > 0 && nameInputRef.current) nameInputRef.current.focus();
    }, [focusTick]);

    if (!currentUser) return null;

    const findProject = (id) => projects.find((project) => String(project.id) === String(id));
    const selectedProject = status === "ready" ? findProject(selectedProjectId) : undefined;
    const projectMembers = selectedProject ? getMembersForProject(teamMembers, selectedProject) : [];

    function updateField(name, value) {
        setForm((current) => ({ ...current, [name]: value }));
    }

    function closeForm() {
        setFormVisible(false);
        setForm(EMPTY_FORM);
        setEditMemberId(null);
    }

    function openAddForm() {
        if (!isManager) return;
        setEditMemberId(null);
        const project = findProject(selectedProjectId);
        setForm({ ...EMPTY_FORM, projectName: project ? getProjectName(project) : "" });
        setFormVisible(true);
        setFocusTick((tick) => tick + 1);
        setScrollTick((tick) => tick + 1);
    }

    function editMember(memberId) {
        if (!isManager) return;
        const member = teamMembers.find((item) => String(item.id) === String(memberId));
        if (!member) return;

        let assignedProject = workspaceProjectId
            ? findProject(workspaceProjectId)
            : member.projectId !== undefined ? findProject(member.projectId) : null;

        if (!assignedProject) {
            const assignedName = getMemberProjectName(member).toLowerCase();
            assignedProject = projects.find((project) => getProjectName(project).toLowerCase() === assignedName);
        }

        setForm({
            name: member.name || "",
            email: member.email || "",
            department: member.department || "",
            role: member.role || "",
            projectName: assignedProject ? getProjectName(assignedProject) : getMemberProjectName(member)
        });
        setEditMemberId(member.id);
        setFormVisible(true);
        setScrollTick((tick) => tick + 1);
    }

    async function deleteMember(memberId) {
        if (!isManager) return;
        const member = teamMembers.find((item) => String(item.id) === String(memberId));
        if (!member) return;
        if (!confirm(`Remove ${member.name || "this member"}? This deletes the member record.`)) return;

        try {
            const response = await fetch(`${TEAM_MEMBERS_API}/${encodeURIComponent(memberId)}`, { method: "DELETE" });
            if (!response.ok) throw new Error(`Delete request failed with status ${response.status}`);
            await loadTeamMembers();
        } catch (error) {
            console.error("Delete member error:", error);
            alert("Unable to remove the member. Check that JSON Server is running.");
        }
    }

    async function saveMember(event) {
        event.preventDefault();
        if (!isManager) return;

        const name = form.name.trim();
        const email = form.email.trim();
        const role = form.role.trim();
        const department = form.department.trim();
        const enteredProjectName = form.projectName.trim();

        if (!name || !email || !role || !department || !enteredProjectName) {
            alert("Please fill in all fields.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        const project = workspaceProjectId
            ? findProject(workspaceProjectId)
            : projects.find((item) => getProjectName(item).toLowerCase() === enteredProjectName.toLowerCase());
        if (!project) {
            alert("Please select an existing project from the suggestions.");
            if (projectNameInputRef.current) projectNameInputRef.current.focus();
            return;
        }

        const duplicateEmail = teamMembers.some((member) =>
            String(member.id) !== String(editMemberId) &&
            String(member.email || "").toLowerCase() === email.toLowerCase()
        );
        if (duplicateEmail) {
            alert("A team member with this email already exists.");
            return;
        }

        try {
            const projectName = getProjectName(project);
            const existingMember = teamMembers.find((member) => String(member.id) === String(editMemberId));
            const account = users.find((item) => String(item.email || "").toLowerCase() === email.toLowerCase());
            const memberProjectIds = new Set(
                Array.isArray(existingMember?.projectIds)
                    ? existingMember.projectIds.map(String)
                    : existingMember?.projectId ? [String(existingMember.projectId)] : []
            );
            memberProjectIds.add(String(project.id));
            const userId = existingMember?.userId || account?.id || "";
            const memberData = {
                name,
                email,
                role,
                department,
                project: projectName,
                projectName,
                projectId: String(project.id),
                projectIds: Array.from(memberProjectIds),
                ...(userId ? { userId: String(userId) } : {})
            };

            if (editMemberId !== null) {
                if (!existingMember) throw new Error("Team member not found.");
                await sendMember(
                    `${TEAM_MEMBERS_API}/${encodeURIComponent(editMemberId)}`,
                    "PATCH",
                    { ...existingMember, ...memberData }
                );
            } else {
                await sendMember(TEAM_MEMBERS_API, "POST", memberData);
            }

            if (account) {
                if (!Array.isArray(account.projectIds)) account.projectIds = [];
                const projectIds = new Set(account.projectIds.map(String));
                projectIds.add(String(project.id));
                const userResponse = await fetch(`${USERS_API}/${encodeURIComponent(account.id)}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ projectIds: Array.from(projectIds) })
                });
                if (!userResponse.ok) throw new Error(`Unable to update project access for ${account.email}`);

                const assignedUserIds = new Set(
                    Array.isArray(project.assignedUserIds) ? project.assignedUserIds.map(String) : []
                );
                assignedUserIds.add(String(account.id));
                const projectResponse = await fetch(`${PROJECTS_API}/${encodeURIComponent(project.id)}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ assignedUserIds: Array.from(assignedUserIds) })
                });
                if (!projectResponse.ok) throw new Error(`Unable to update project assignment for ${account.email}`);
            }

            chooseProject(String(project.id));
            closeForm();
            await loadTeamMembers();
        } catch (error) {
            console.error("Save member error:", error);
            alert("Unable to save the team member. Check JSON Server and try again.");
        }
    }

    const isEditing = editMemberId !== null;

    return (
        <Layout activePage="team">
            <div className="container">
                <main className="main-content">
                    <div className="page-content">
                        <section className="team-page">
                            <TeamHeader workspaceProjectId={workspaceProjectId}
                                isManager={isManager} onAdd={openAddForm} />
                            <ProjectSelector workspaceProjectId={workspaceProjectId}
                                status={status} projects={projects}
                                selectedProjectId={selectedProjectId} onChange={chooseProject} />
                            <ProjectSummary status={status} selectedProject={selectedProject}
                                memberCount={projectMembers.length} />
                            {formVisible && (
                                <MemberForm visible={formVisible} isManager={isManager}
                                    isEditing={isEditing} form={form}
                                    workspaceProjectId={workspaceProjectId} projects={projects}
                                    status={status} memberFormBoxRef={memberFormBoxRef}
                                    nameInputRef={nameInputRef} projectNameInputRef={projectNameInputRef}
                                    updateField={updateField} closeForm={closeForm} saveMember={saveMember} />
                            )}
                            <MembersSection status={status} projects={projects}
                                selectedProject={selectedProject} projectMembers={projectMembers}
                                isManager={isManager} editMember={editMember} deleteMember={deleteMember} />
                        </section>
                    </div>
                </main>
            </div>
        </Layout>
    );
}
