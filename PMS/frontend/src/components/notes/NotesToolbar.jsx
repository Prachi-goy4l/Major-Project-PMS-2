import { useNavigate } from "react-router-dom";
import PMS from "../../utils/pms";

export default function NotesToolbar({
    initialized,
    currentProjectId,
    allProjects,
    search,
    sort,
    category,
    categories,
    activeCategory,
    message,
    onSearch,
    onSort,
    onCategory
}) {
    const navigate = useNavigate();
    return (
        <>
            <div className="notes-toolbar">
                <div>
                    <h2>Shared Notes</h2>
                    <p>Notes available to members of this project.</p>
                </div>
                <div className="toolbar-controls">
                    <label className="search-box">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input
                            type="search"
                            id="searchNotes"
                            placeholder="Search notes..."
                            aria-label="Search notes"
                            value={search}
                            onChange={onSearch}
                        />
                    </label>
                    <select
                        id="sortNotes"
                        aria-label="Sort notes"
                        value={sort}
                        onChange={onSort}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="title">Title A–Z</option>
                    </select>
                </div>
            </div>

            <div className="filter-row">
                <label htmlFor="projectFilter">Project</label>
                <select
                    id="projectFilter"
                    disabled={!initialized}
                    value={initialized ? String(currentProjectId) : ""}
                    onChange={(event) => {
                        if (event.target.value) {
                            navigate(PMS.urlForPage("notes.html", event.target.value));
                        }
                    }}
                >
                    {initialized ? allProjects.map((project) => (
                        <option key={project.id} value={String(project.id)}>
                            {project.projectName || project.name || "Untitled"}
                        </option>
                    )) : <option value="">Loading projects...</option>}
                </select>

                <label htmlFor="tagFilter">Category</label>
                <select
                    id="tagFilter"
                    value={category ? activeCategory : ""}
                    onChange={onCategory}
                >
                    <option value="">All categories</option>
                    {categories.map((item) => (
                        <option key={item} value={item}>{item}</option>
                    ))}
                </select>
            </div>

            <div
                id="notesMessage"
                className={`notes-message${message?.isError ? " error" : ""}`}
                role="status"
                hidden={!message}
            >
                {message?.text || ""}
            </div>
        </>
    );
}
