export const STATUS_CLASSES = {
    "In Progress": "in-progress",
    "Not Started": "not-started",
    "Completed": "completed"
};

export const FILTERS = [
    { status: "all", label: "All Projects" },
    { status: "In Progress", label: "In Progress" },
    { status: "Not Started", label: "Not Started" },
    { status: "Completed", label: "Completed" }
];

export const EMPTY_FORM = {
    projectName: "",
    members: "",
    description: "",
    startDate: "",
    deadline: "",
    status: "",
    assignedUserIds: []
};

export function formatDate(value) {
    if (!value) {
        return "Not set";
    }

    const parts = value.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return value;
    }

    return new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(new Date(parts[0], parts[1] - 1, parts[2]));
}
