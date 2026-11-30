export default function ProjectModal({
    modalOpen,
    isEditing,
    form,
    manager,
    employees,
    saving,
    projectNameRef,
    onClose,
    onSubmit,
    onFieldChange
}) {
    return (
        <div
            className="modal"
            id="projectModal"
            style={{ display: modalOpen ? "flex" : "none" }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="modal-content">
                <div className="modal-header">
                    <h2 id="projectModalTitle">
                        <i className={`fa-solid ${isEditing ? "fa-pen" : "fa-plus"}`} aria-hidden="true"></i>{" "}
                        {isEditing ? "Edit Project" : "Add New Project"}
                    </h2>

                    <button
                        className="close-btn"
                        id="closeProjectModal"
                        type="button"
                        aria-label="Close dialog"
                        onClick={onClose}
                    >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                </div>

                <form id="projectForm" onSubmit={onSubmit}>
                    <div className="form-group">
                        <label htmlFor="projectName">Project Name</label>
                        <input
                            type="text"
                            id="projectName"
                            placeholder="Enter project name"
                            required
                            ref={projectNameRef}
                            value={form.projectName}
                            onChange={(event) => onFieldChange("projectName", event.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="members">Assigned Members</label>
                        <input
                            type="text"
                            id="members"
                            placeholder="Enter member names"
                            value={form.members}
                            onChange={(event) => onFieldChange("members", event.target.value)}
                        />
                    </div>

                    <div className="form-group full-width manager-project-access" hidden={!manager}>
                        <label htmlFor="assignedEmployees">Employee Project Access</label>
                        <select
                            id="assignedEmployees"
                            multiple
                            size={4}
                            aria-describedby="employeeAccessHelp"
                            disabled={employees.length === 0}
                            value={employees.length === 0 ? [""] : form.assignedUserIds}
                            onChange={(event) =>
                                onFieldChange(
                                    "assignedUserIds",
                                    Array.from(event.target.selectedOptions).map((option) => option.value)
                                )
                            }
                        >
                            {employees.length === 0 ? (
                                <option value="">No employee accounts found</option>
                            ) : (
                                employees.map((user) => (
                                    <option key={user.id} value={String(user.id)}>
                                        {`${user.name} (${user.email})`}
                                    </option>
                                ))
                            )}
                        </select>
                        <small id="employeeAccessHelp">Hold Ctrl (Windows) or Command (Mac) to select multiple employees.</small>
                    </div>

                    <div className="form-group full-width">
                        <label htmlFor="description">Project Description</label>
                        <textarea
                            id="description"
                            placeholder="Enter project description"
                            required
                            value={form.description}
                            onChange={(event) => onFieldChange("description", event.target.value)}
                        ></textarea>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="startDate">Start Date</label>
                            <input
                                type="date"
                                id="startDate"
                                required
                                value={form.startDate}
                                onChange={(event) => onFieldChange("startDate", event.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="deadline">Deadline</label>
                            <input
                                type="date"
                                id="deadline"
                                required
                                value={form.deadline}
                                onChange={(event) => onFieldChange("deadline", event.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="status">Status</label>
                        <select
                            id="status"
                            required
                            value={form.status}
                            onChange={(event) => onFieldChange("status", event.target.value)}
                        >
                            <option value="">Select Status</option>
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <button type="submit" className="submit-project-btn" disabled={saving}>
                        <i className="fa-solid fa-plus" aria-hidden="true"></i>
                        <span>{isEditing ? "Save Changes" : "Add Project"}</span>
                    </button>
                </form>
            </div>
        </div>
    );
}
