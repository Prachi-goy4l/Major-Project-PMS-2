export default function NotesEmptyState({ visible, rendered, title, text, onCreate }) {
    return (
        <div id="emptyState" className="empty-state" hidden={!visible}>
            <div className="empty-icon">
                <i className="fa-regular fa-note-sticky"></i>
            </div>
            <h3>{rendered ? title : "No notes found"}</h3>
            <p>{rendered ? text : "Create a note to share important information with your project team."}</p>
            <button type="button" className="btn btn-primary" id="emptyAddNoteBtn" onClick={onCreate}>
                <i className="fa-solid fa-plus"></i>
                Create your first note
            </button>
        </div>
    );
}
