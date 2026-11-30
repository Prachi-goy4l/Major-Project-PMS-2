export function getProjectName(project) {
    if (!project) return "";
    return String(project.projectName || project.name || project.title || "").trim();
}

export function getMemberProjectName(member) {
    return String(member.projectName || member.project || "").trim();
}

export function getMembersForProject(teamMembers, project) {
    if (!project) return [];
    const projectId = String(project.id);

    return teamMembers.filter((member) => {
        if (Array.isArray(member.projectIds)) {
            return member.projectIds.some((id) => String(id) === projectId);
        }
        return member.projectId !== undefined &&
            member.projectId !== null &&
            String(member.projectId) === projectId;
    });
}

export function getInitials(name) {
    return String(name)
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase() || "?";
}
