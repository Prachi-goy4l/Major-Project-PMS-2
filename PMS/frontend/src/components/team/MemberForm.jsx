import { getProjectName } from "./teamUtils";

export default function MemberForm({
    visible,
    isManager,
    isEditing,
    form,
    workspaceProjectId,
    projects,
    status,
    memberFormBoxRef,
    nameInputRef,
    projectNameInputRef,
    updateField,
    closeForm,
    saveMember
}) {
    if (!isManager) return null;

    return (
        <div
            className={`form-box${visible ? " show" : ""}`}
            id="memberFormBox"
            ref={memberFormBoxRef}
        >
            <div className="form-title">
                <div>
                    <h3 id="formHeading">{isEditing ? "Edit Team Member" : "Add Team Member"}</h3>
                    <p>Add a member to an existing project.</p>
                </div>
                <button type="button" id="closeFormBtn" className="close-form" aria-label="Close form" onClick={closeForm}>
                    <i className="fa-solid fa-xmark"></i>
                </button>
            </div>

            <form id="teamForm" onSubmit={saveMember}>
                <div className="form-field">
                    <label htmlFor="name">Full Name</label>
                    <input type="text" id="name" placeholder="Enter full name" required ref={nameInputRef}
                        value={form.name} onChange={(event) => updateField("name", event.target.value)} />
                </div>
                <div className="form-field">
                    <label htmlFor="email">Email Address</label>
                    <input type="email" id="email" placeholder="Enter email address" required
                        value={form.email} onChange={(event) => updateField("email", event.target.value)} />
                </div>
                <div className="form-field">
                    <label htmlFor="department">Department</label>
                    <input type="text" id="department" placeholder="Enter department" required
                        value={form.department} onChange={(event) => updateField("department", event.target.value)} />
                </div>
                {!workspaceProjectId && (
                    <div className="form-field">
                        <label htmlFor="projectName">Project Name</label>
                        <input type="text" id="projectName" list="projectList" placeholder="Select an existing project" required
                            ref={projectNameInputRef} value={form.projectName}
                            onChange={(event) => updateField("projectName", event.target.value)} />
                        <datalist id="projectList">
                            {status === "ready" && projects.map((project) => {
                                const name = getProjectName(project);
                                return name ? <option key={project.id} value={name} label={name}></option> : null;
                            })}
                        </datalist>
                    </div>
                )}
                <div className="form-field">
                    <label htmlFor="role">Role in Project</label>
                    <input type="text" id="role" placeholder="e.g. Developer" required
                        value={form.role} onChange={(event) => updateField("role", event.target.value)} />
                </div>
                <div className="form-buttons">
                    <button type="button" id="cancelBtn" className="cancel-btn" onClick={closeForm}>Cancel</button>
                    <button type="submit" className="save-member-btn">
                        <i className={`fa-solid ${isEditing ? "fa-check" : "fa-user-plus"}`}></i>{" "}
                        {isEditing ? "Update Member" : "Add Member"}
                    </button>
                </div>
            </form>
        </div>
    );
}
