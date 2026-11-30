export default function NoteModal({
    open,
    form,
    formError,
    saving,
    initialized,
    allProjects,
    titleRef,
    onClose,
    onSubmit,
    onUpdateField
}) {
    return (
        <div
            className="modal-overlay"
            id="noteModal"
            hidden={!open}
            onClick={(event) => event.target === event.currentTarget && onClose()}
        >
            <section className="note-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
                <div className="modal-header">
                    <div>
                        <h2 id="modalTitle">{form.id ? "Edit Note" : "Create Note"}</h2>
                        <p>Share useful information with your project team.</p>
                    </div>
                    <button type="button" className="modal-close" id="closeNoteModal" aria-label="Close" onClick={onClose}>
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <form id="noteForm" onSubmit={onSubmit}>
                    <input type="hidden" id="noteId" value={form.id} readOnly />
                    <div className="form-group">
                        <label htmlFor="noteTitle">Note title <span>*</span></label>
                        <input
                            type="text"
                            id="noteTitle"
                            maxLength={120}
                            placeholder="e.g. Homepage Design Decisions"
                            required
                            ref={titleRef}
                            value={form.title}
                            onChange={(event) => onUpdateField("title", event.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="noteProject">Project <span>*</span></label>
                        <select id="noteProject" required value={form.project} onChange={(event) => onUpdateField("project", event.target.value)}>
                            {initialized ? allProjects.map((project) => (
                                <option key={project.id} value={String(project.id)}>
                                    {project.projectName || project.name || "Untitled"}
                                </option>
                            )) : <option value="">Select a project</option>}
                        </select>
                        <small>Only projects you can access are available.</small>
                    </div>
                    <div className="form-group">
                        <label htmlFor="noteCategory">Category</label>
                        <select id="noteCategory" value={form.category} onChange={(event) => onUpdateField("category", event.target.value)}>
                            <option value="General">General</option>
                            <option value="Meeting">Meeting</option>
                            <option value="Design">Design</option>
                            <option value="Development">Development</option>
                            <option value="Requirements">Requirements</option>
                            <option value="Decisions">Decisions</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="noteContent">Note content <span>*</span></label>
                        <textarea
                            id="noteContent"
                            rows="7"
                            maxLength={15000}
                            placeholder="Write project information, decisions, ideas, or updates..."
                            required
                            value={form.content}
                            onChange={(event) => onUpdateField("content", event.target.value)}
                        ></textarea>
                    </div>
                    <label className="pin-option">
                        <input
                            type="checkbox"
                            id="notePinned"
                            checked={form.pinned}
                            onChange={(event) => onUpdateField("pinned", event.target.checked)}
                        />
                        <span><i className="fa-solid fa-thumbtack"></i> Pin this note</span>
                    </label>
                    <div id="formError" className="form-error" role="alert" hidden={!formError}>
                        {formError || ""}
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" id="cancelNoteBtn" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" id="saveNoteBtn" disabled={saving}>
                            {saving ? (
                                <><i className="fa-solid fa-spinner fa-spin"></i> Saving...</>
                            ) : (
                                <><i className="fa-solid fa-floppy-disk"></i> Save Note</>
                            )}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}
