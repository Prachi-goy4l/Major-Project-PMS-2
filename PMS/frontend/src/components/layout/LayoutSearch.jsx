import { useEffect, useRef, useState } from "react";
import { Link } from "../../utils/router";
import PMS from "../../utils/pms";

let searchableRecordsPromise = null;

export function resetSearchCache() {
    searchableRecordsPromise = null;
}

async function searchEverything(query, isOverallDashboard) {
    const searchTerm = query.trim().toLocaleLowerCase();
    if (!searchTerm) {
        return [];
    }

    if (!searchableRecordsPromise) {
        searchableRecordsPromise = Promise.all([
            PMS.fetchCollection("projects"),
            PMS.fetchCollection("tasks"),
            PMS.fetchCollection("teamMembers")
        ]).then(function (collections) {
            const [allProjects, allTasks, allMembers] = collections;
            const user = PMS.getUser();
            const allowedProjects = PMS.accessibleProjects(allProjects, user);
            const allowedIds = new Set(allowedProjects.map((project) => String(project.id)));
            const records = [];

            allowedProjects.forEach(function (project) {
                records.push({
                    type: "Project",
                    href: PMS.urlForPage("project-dashboard.html", project.id),
                    icon: "fa-folder",
                    record: project
                });
            });
            if (!isOverallDashboard) {
                allTasks.filter((task) => allowedIds.has(String(task.projectId))).forEach(function (task) {
                    records.push({
                        type: "Task",
                        href: PMS.urlForPage("tasks.html", task.projectId),
                        icon: "fa-square-check",
                        record: task
                    });
                });
                allMembers.filter((member) =>
                    Array.isArray(member.projectIds) &&
                    member.projectIds.some((id) => allowedIds.has(String(id)))
                ).forEach(function (member) {
                    const projectId = member.projectIds.map(String).find((id) => allowedIds.has(id));
                    records.push({
                        type: "Team Member",
                        href: PMS.urlForPage("team.html", projectId),
                        icon: "fa-users",
                        record: member
                    });
                });
            }

            return records.map(function (entry) {
                const record = entry.record;
                const fields = Object.values(record)
                    .filter((value) => typeof value === "string" || typeof value === "number")
                    .map(String);
                return {
                    type: entry.type,
                    href: entry.href,
                    icon: entry.icon,
                    title: record.projectName || record.taskName || record.name || record.title || "Untitled",
                    detail: record.description || record.email || record.status || record.role || "",
                    searchText: fields.join(" ").toLocaleLowerCase()
                };
            });
        }).catch(function (error) {
            searchableRecordsPromise = null;
            throw error;
        });
    }

    const records = await searchableRecordsPromise;
    return records.filter((record) => record.searchText.includes(searchTerm));
}

export default function LayoutSearch({ isOverallDashboard }) {
    const [search, setSearch] = useState({ results: [], message: "" });
    const searchRequest = useRef(0);
    const searchInputRef = useRef(null);
    const searchWrapperRef = useRef(null);
    const searchHidden = search.message ? false : search.results.length === 0;

    useEffect(() => {
        function onDocumentClick(event) {
            if (searchWrapperRef.current && !searchWrapperRef.current.contains(event.target)) {
                setSearch({ results: [], message: "" });
            }
        }
        document.addEventListener("click", onDocumentClick);
        return () => document.removeEventListener("click", onDocumentClick);
    }, []);

    async function handleSearchInput(event) {
        const query = event.target.value.trim();
        const requestId = ++searchRequest.current;
        if (!query) {
            setSearch({ results: [], message: "" });
            return;
        }

        setSearch({ results: [], message: "Searching..." });
        try {
            const results = await searchEverything(query, isOverallDashboard);
            if (requestId !== searchRequest.current) {
                return;
            }
            setSearch({ results, message: results.length ? "" : "No matching results." });
        } catch (error) {
            if (requestId !== searchRequest.current) {
                return;
            }
            console.error("Search error:", error);
            setSearch({ results: [], message: "Search is unavailable. Make sure JSON Server is running." });
        }
    }

    function handleSearchKeyDown(event) {
        if (event.key === "Escape") {
            setSearch({ results: [], message: "" });
            searchInputRef.current.blur();
        }
    }

    return (
        <div className="layout-search-wrapper" ref={searchWrapperRef}>
            <label className="layout-search">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <input
                    type="search"
                    placeholder={isOverallDashboard ? "Search your projects..." : "Search projects, tasks, or team members..."}
                    aria-label="Search"
                    autoComplete="off"
                    ref={searchInputRef}
                    onInput={handleSearchInput}
                    onKeyDown={handleSearchKeyDown}
                />
            </label>
            <div
                className="layout-search-results"
                role="listbox"
                aria-label="Search results"
                hidden={searchHidden}
            >
                {search.message ? (
                    <p className="layout-search-message">{search.message}</p>
                ) : (
                    search.results.map(function (result, index) {
                        return (
                            <Link
                                key={`${result.href}-${index}`}
                                className="layout-search-result"
                                to={result.href}
                                role="option"
                            >
                                <i className={`fa-solid ${result.icon}`} aria-hidden="true"></i>
                                <span className="layout-search-result-text">
                                    <strong>{result.title}</strong>
                                    <small>{`${result.type}${result.detail ? ` · ${result.detail}` : ""}`}</small>
                                </span>
                            </Link>
                        );
                    })
                )}
            </div>
        </div>
    );
}
