import { formatDate } from "./notesUtils";

export default function NoteCard({ note, canEdit, projectName, onTogglePin, onEdit, onDelete }) {
    return (
        <article className="note-card">
            <div className="note-card-header">
                <div className="note-icon">
                    <i className="fa-regular fa-note-sticky"></i>
                </div>
                <div className="note-heading">
                    <h3>{note.title || "Untitled note"}</h3>
                    <p className="note-project">{projectName}</p>
                </div>
                {note.isPinned && (
                    <span className="note-pin" title="Pinned note">
                        <i className="fa-solid fa-thumbtack"></i>
                    </span>
                )}
            </div>
            <p className="note-content">{note.content || ""}</p>
            <div className="note-meta">
                <span className="note-category">{note.category || "General"}</span>
                <span className="note-date">
                    <i className="fa-regular fa-clock"></i>
                    {" "}{formatDate(note.updatedAt || note.createdAt)}
                </span>
            </div>
            <div className="note-footer">
                <span className="note-author">
                    <i className="fa-regular fa-user"></i>
                    {" "}{note.createdByName || "Team member"}
                </span>
                {canEdit && (
                    <div className="note-actions">
                        <button
                            type="button"
                            className="icon-btn pin-btn"
                            title={note.isPinned ? "Unpin note" : "Pin note"}
                            aria-label={note.isPinned ? "Unpin note" : "Pin note"}
                            onClick={() => onTogglePin(note.id)}
                        >
                            <i className="fa-solid fa-thumbtack"></i>
                        </button>
                        <button type="button" className="icon-btn edit-btn" title="Edit note" aria-label="Edit note" onClick={() => onEdit(note)}>
                            <i className="fa-solid fa-pen"></i>
                        </button>
                        <button type="button" className="icon-btn delete-btn" title="Delete note" aria-label="Delete note" onClick={() => onDelete(note.id)}>
                            <i className="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                )}
            </div>
        </article>
    );
}
