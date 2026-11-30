import { useState, useEffect, useRef, useCallback } from "react";
import Layout from "../components/Layout";
import PMS from "../utils/pms";
import NotesHeader from "../components/notes/NotesHeader";
import NotesStats from "../components/notes/NotesStats";
import NotesToolbar from "../components/notes/NotesToolbar";
import NotesGrid from "../components/notes/NotesGrid";
import NotesEmptyState from "../components/notes/NotesEmptyState";
import NoteModal from "../components/notes/NoteModal";
import { normalize } from "../components/notes/notesUtils";

const API_URL = "http://localhost:3000";
const NOTES_URL = `${API_URL}/notes`;

const EMPTY_FORM = {
    id: "",
    title: "",
    project: "",
    category: "General",
    content: "",
    pinned: false
};

/* =====================================================
   HELPERS
   ===================================================== */

function getUserId(user) {
    return String(user?.id ?? user?.userId ?? "");
}

function getUserName(user) {
    return user?.name || user?.username || user?.email || "Unknown user";
}

function isManagerUser(user) {
    return ["manager", "admin", "administrator"].includes(normalize(user?.role));
}

async function fetchJSON(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        throw new Error(`Request failed (${response.status}). Please try again.`);
    }

    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

export default function Notes() {
    useEffect(() => {
        document.title = "Project Notes | WorkSphere";
    }, []);

    const urlProjectId = PMS.projectIdFromUrl();

    const [currentUser, setCurrentUser] = useState(null);
    const [currentProjectId, setCurrentProjectId] = useState(null);
    const [allProjects, setAllProjects] = useState([]);
    const [allNotes, setAllNotes] = useState([]);
    const [allMembers, setAllMembers] = useState([]);
    const [canLoadNotes, setCanLoadNotes] = useState(false);
    const [rendered, setRendered] = useState(false);
    const [message, setMessage] = useState(null); // { text, isError }

    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("newest");
    const [category, setCategory] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState(null);
    const [saving, setSaving] = useState(false);
    const noteTitleRef = useRef(null);

    useEffect(() => {
        if (!modalOpen) return undefined;
        document.body.classList.add("modal-open");
        return () => document.body.classList.remove("modal-open");
    }, [modalOpen]);

    const showMessage = useCallback((text, isError = false) => {
        setMessage({ text, isError });
    }, []);

    const loadNotes = useCallback(async function loadNotes() {
        try {
            const result = await PMS.fetchCollection("notes");
            setAllNotes(Array.isArray(result) ? result : []);
            setRendered(true);
            setMessage(null);
        } catch {
            showMessage("Unable to load notes. Check JSON Server and your notes collection.", true);
        }
    }, [showMessage]);

    /* =====================================================
       INITIALIZE
       ===================================================== */
    useEffect(() => {
        let cancelled = false;
        let removeListener = null;

        (async function initializeNotes() {
            try {
                const user = PMS.getUser();
                setCurrentUser(user);

                if (!user) {
                    showMessage("Your login session could not be identified. Please sign in again.", true);
                    return;
                }

                let projectId = urlProjectId;

                const [projects, members] = await Promise.all([
                    PMS.fetchCollection("projects"),
                    PMS.fetchCollection("teamMembers")
                ]);

                let projectsForUser = PMS.accessibleProjects(projects, user);

                if (projectId) {
                    projectsForUser = projectsForUser.filter(
                        (project) => String(project.id) === String(projectId)
                    );
                } else if (projectsForUser.length === 1) {
                    projectId = String(projectsForUser[0].id);
                }

                if (!projectsForUser.length) {
                    showMessage("No accessible project was found. Open Notes from a project workspace.", true);
                    return;
                }

                if (!projectId) {
                    projectId = String(projectsForUser[0].id);
                }

                if (cancelled) return;

                setAllProjects(projectsForUser);
                setAllMembers(members);
                setCurrentProjectId(String(projectId));
                setForm((current) => ({ ...current, project: String(projectId) }));
                setCanLoadNotes(true);

                document.addEventListener("workSphereNotesChanged", loadNotes);
                removeListener = () => document.removeEventListener("workSphereNotesChanged", loadNotes);

                await loadNotes();
            } catch (error) {
                console.error("Notes initialization error:", error);

                showMessage(
                    "Notes could not be initialized. Check your PMS session, layout.js, and JSON Server.",
                    true
                );
            }
        })();

        return () => {
            cancelled = true;
            if (removeListener) removeListener();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const closeModal = useCallback(function closeModal() {
        setModalOpen(false);
        setFormError(null);
    }, []);

    useEffect(() => {
        function onKeyDown(event) {
            if (event.key === "Escape" && modalOpen) {
                closeModal();
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [modalOpen, closeModal]);

    useEffect(() => {
        if (modalOpen && noteTitleRef.current) {
            noteTitleRef.current.focus();
        }
    }, [modalOpen]);

    /* =====================================================
       DERIVED DATA
       ===================================================== */
    const manager = isManagerUser(currentUser);

    function getProjectName(projectId) {
        const project = allProjects.find((item) => String(item.id) === String(projectId));
        return project?.projectName || project?.name || "Project";
    }

    function canEditNote(note) {
        if (manager) return true;

        const userId = getUserId(currentUser);

        return Boolean(userId) && String(note.createdBy ?? note.createdById ?? "") === userId;
    }

    const projectNotes = allNotes.filter(
        (note) => String(note.projectId) === String(currentProjectId)
    );

    const categories = [
        ...new Set(projectNotes.map((note) => note.category || "General").filter(Boolean))
    ].sort();
    const activeCategory = categories.includes(category) ? category : "";

    let visibleNotes = projectNotes;
    const searchTerm = normalize(search);

    if (searchTerm) {
        visibleNotes = visibleNotes.filter((note) => [
            note.title,
            note.content,
            note.createdByName,
            note.category,
            getProjectName(note.projectId)
        ].some((value) => normalize(value).includes(searchTerm)));
    }

    if (activeCategory) {
        visibleNotes = visibleNotes.filter((note) => (note.category || "General") === activeCategory);
    }

    visibleNotes = [...visibleNotes];

    if (sort === "title") {
        visibleNotes.sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));
    } else if (sort === "oldest") {
        visibleNotes.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    } else {
        // Pinned notes appear first, then newest notes.
        visibleNotes.sort((a, b) => {
            if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
                return Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
            }

            return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
        });
    }

    // Statistics
    const userId = getUserId(currentUser);
    const projectMembers = allMembers.filter((member) => {
        const projectIds = Array.isArray(member.projectIds)
            ? member.projectIds.map(String)
            : member.projectId != null
                ? [String(member.projectId)]
                : [];

        return projectIds.includes(String(currentProjectId));
    });
    const uniqueMembers = new Set(
        projectMembers.map((member) =>
            String(member.userId ?? member.id ?? member.email ?? member.name)
        )
    );
    const stats = rendered
        ? {
            total: projectNotes.length,
            pinned: projectNotes.filter((note) => note.isPinned === true).length,
            members: uniqueMembers.size,
            mine: projectNotes.filter((note) => String(note.createdBy ?? note.createdById ?? "") === userId).length
        }
        : { total: 0, pinned: 0, members: 0, mine: 0 };

    /* =====================================================
       MODAL / CRUD
       ===================================================== */
    function openModal(note = null) {
        if (!allProjects.length) {
            showMessage("You need access to a project before creating notes.", true);
            return;
        }

        setFormError(null);
        setSaving(false);

        if (note) {
            setForm({
                id: String(note.id),
                title: note.title || "",
                project: String(note.projectId),
                category: note.category || "General",
                content: note.content || "",
                pinned: Boolean(note.isPinned)
            });
        } else {
            setForm({ ...EMPTY_FORM, project: String(currentProjectId) });
        }

        setModalOpen(true);
    }

    function updateField(name, value) {
        setForm((current) => ({ ...current, [name]: value }));
    }

    async function saveNote(event) {
        event.preventDefault();

        const id = form.id;
        const title = form.title.trim();
        const content = form.content.trim();
        const projectId = form.project;
        const noteCategory = form.category;
        const isPinned = form.pinned;

        if (!title || !content || !projectId) {
            setFormError("Please complete all required fields.");
            return;
        }

        if (!allProjects.some((project) => String(project.id) === String(projectId))) {
            setFormError("You do not have access to this project.");
            return;
        }

        const existingNote = id
            ? allNotes.find((note) => String(note.id) === String(id))
            : null;

        if (id && (!existingNote || !canEditNote(existingNote))) {
            setFormError("You do not have permission to edit this note.");
            return;
        }

        const now = new Date().toISOString();

        const noteData = {
            projectId: String(projectId),
            projectName: getProjectName(projectId),
            title,
            content,
            category: noteCategory,
            isPinned,
            updatedAt: now
        };

        if (existingNote) {
            noteData.createdBy = existingNote.createdBy;
            noteData.createdByName = existingNote.createdByName;
            noteData.createdAt = existingNote.createdAt;
        } else {
            noteData.createdBy = getUserId(currentUser);
            noteData.createdByName = getUserName(currentUser);
            noteData.createdAt = now;
        }

        setSaving(true);

        try {
            const url = existingNote
                ? `${NOTES_URL}/${encodeURIComponent(id)}`
                : NOTES_URL;

            const savedNote = await fetchJSON(url, {
                method: existingNote ? "PUT" : "POST",
                body: JSON.stringify(existingNote ? { ...existingNote, ...noteData } : noteData)
            });

            if (existingNote) {
                setAllNotes((notes) => notes.map((note) =>
                    String(note.id) === String(id)
                        ? { ...existingNote, ...noteData, ...savedNote }
                        : note
                ));
            } else if (savedNote) {
                setAllNotes((notes) => [...notes, savedNote]);
            }

            closeModal();
            showMessage(existingNote
                ? "Note updated successfully."
                : "Note created and shared with your project.");

            document.dispatchEvent(new CustomEvent("workSphereNotesChanged"));
        } catch (error) {
            setFormError(
                `${error.message} Check that JSON Server is running and the notes collection exists.`
            );
        } finally {
            setSaving(false);
        }
    }

    async function togglePin(id) {
        const note = allNotes.find((item) => String(item.id) === String(id));

        if (!note || !canEditNote(note)) return;

        try {
            const updatedNote = {
                ...note,
                isPinned: !note.isPinned,
                updatedAt: new Date().toISOString()
            };

            const savedNote = await fetchJSON(`${NOTES_URL}/${encodeURIComponent(id)}`, {
                method: "PATCH",
                body: JSON.stringify({
                    isPinned: updatedNote.isPinned,
                    updatedAt: updatedNote.updatedAt
                })
            });

            setAllNotes((notes) => notes.map((item) =>
                String(item.id) === String(id) ? { ...updatedNote, ...savedNote } : item
            ));
            setMessage(null);
        } catch (error) {
            showMessage(`Could not update the note: ${error.message}`, true);
        }
    }

    async function deleteNote(id) {
        const note = allNotes.find((item) => String(item.id) === String(id));

        if (!note || !canEditNote(note)) return;

        const confirmed = window.confirm(
            `Delete "${note.title || "this note"}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await fetchJSON(`${NOTES_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });

            setAllNotes((notes) => notes.filter((item) => String(item.id) !== String(id)));
            showMessage("Note deleted successfully.");

            document.dispatchEvent(new CustomEvent("workSphereNotesChanged"));
        } catch (error) {
            showMessage(`Could not delete the note: ${error.message}`, true);
        }
    }

    // Any re-render of the notes list (search / sort / filter) clears the status message.
    function whenReady(callback) {
        return (event) => {
            if (!canLoadNotes) return;
            setMessage(null);
            callback(event);
        };
    }

    /* =====================================================
       RENDER
       ===================================================== */
    const initialized = canLoadNotes;
    const emptyVisible = rendered && visibleNotes.length === 0;
    const emptyTitle = projectNotes.length === 0
        ? "No notes yet"
        : visibleNotes.length === 0
            ? "No matching notes"
            : "No notes found";
    const emptyText = projectNotes.length === 0
        ? "Create the first note to share useful information with this project team."
        : "Try another search term or select a different category.";

    return (
        <Layout activePage="notes">
            <main className="notes-page">
                <NotesHeader onAdd={() => initialized && openModal()} />
                <NotesStats stats={stats} />

                <section className="notes-workspace">
                    <NotesToolbar
                        initialized={initialized}
                        currentProjectId={currentProjectId}
                        allProjects={allProjects}
                        search={search}
                        sort={sort}
                        category={category}
                        categories={categories}
                        activeCategory={activeCategory}
                        message={message}
                        onSearch={whenReady((event) => setSearch(event.target.value))}
                        onSort={whenReady((event) => setSort(event.target.value))}
                        onCategory={whenReady((event) => setCategory(event.target.value))}
                    />
                    <NotesGrid
                        rendered={rendered}
                        notes={visibleNotes}
                        canEditNote={canEditNote}
                        getProjectName={getProjectName}
                        onTogglePin={togglePin}
                        onEdit={openModal}
                        onDelete={deleteNote}
                    />
                    <NotesEmptyState
                        visible={emptyVisible}
                        rendered={rendered}
                        title={emptyTitle}
                        text={emptyText}
                        onCreate={() => initialized && openModal()}
                    />
                </section>
            </main>

            <NoteModal
                open={modalOpen}
                form={form}
                formError={formError}
                saving={saving}
                initialized={initialized}
                allProjects={allProjects}
                titleRef={noteTitleRef}
                onClose={closeModal}
                onSubmit={saveNote}
                onUpdateField={updateField}
            />
        </Layout>
    );
}
