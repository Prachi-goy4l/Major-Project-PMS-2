export function normalize(value) {
    return String(value ?? "").trim().toLowerCase();
}

export function formatDate(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";

    return date.toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
    });
}
