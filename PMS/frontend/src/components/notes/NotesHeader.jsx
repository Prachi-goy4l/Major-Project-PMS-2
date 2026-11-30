export default function NotesHeader({ onAdd }) {
    return (
        <section className="page-heading">
            <div>
                <h1>Project Notes</h1>
                <p>Share ideas, document decisions, and keep project information organized.</p>
            </div>
            <button type="button" className="btn btn-primary" id="addNoteBtn" onClick={onAdd}>
                <i className="fa-solid fa-plus"></i>
                Add Note
            </button>
        </section>
    );
}
