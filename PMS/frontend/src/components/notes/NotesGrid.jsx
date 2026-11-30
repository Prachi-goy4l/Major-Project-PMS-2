import NoteCard from "./NoteCard";

export default function NotesGrid({ rendered, notes, canEditNote, getProjectName, onTogglePin, onEdit, onDelete }) {
    return (
        <div id="notesGrid" className="notes-grid">
            {rendered && notes.map((note) => (
                <NoteCard
                    key={note.id}
                    note={note}
                    canEdit={canEditNote(note)}
                    projectName={getProjectName(note.projectId)}
                    onTogglePin={onTogglePin}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
