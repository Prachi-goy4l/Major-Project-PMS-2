import { FILTERS } from "./projectUtils";

export default function ProjectsToolbar({
    activeStatus,
    onStatusChange,
    projectCount,
    searchText,
    onSearchChange
}) {
    return (
        <section className="projects-toolbar" aria-label="Project filters">
            <div className="project-filters" role="group" aria-label="Filter projects by status">
                {FILTERS.map((filter) => (
                    <button
                        key={filter.status}
                        className={`project-filter${activeStatus === filter.status ? " active" : ""}`}
                        type="button"
                        data-status={filter.status}
                        aria-pressed={activeStatus === filter.status ? "true" : "false"}
                        onClick={() => onStatusChange(filter.status)}
                    >
                        {filter.label}
                        {filter.status === "all" && (
                            <>
                                {" "}
                                <span id="allProjectCount">{projectCount}</span>
                            </>
                        )}
                    </button>
                ))}
            </div>
            <label className="project-search">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <input
                    id="projectSearch"
                    type="search"
                    placeholder="Search projects..."
                    autoComplete="off"
                    value={searchText}
                    onChange={(event) => onSearchChange(event.target.value)}
                />
            </label>
        </section>
    );
}
