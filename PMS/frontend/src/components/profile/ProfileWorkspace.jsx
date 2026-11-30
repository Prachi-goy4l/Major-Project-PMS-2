import { Link } from "../../utils/router";

const SHORTCUTS = [
    {
        href: "/projects",
        icon: "fa-folder-open",
        title: "Projects",
        description: "Manage your projects"
    },
    {
        href: "/tasks",
        icon: "fa-list-check",
        title: "Tasks",
        description: "Review work and progress"
    },
    {
        href: "/team",
        icon: "fa-users",
        title: "Team",
        description: "View your team members"
    }
];

export default function ProfileWorkspace() {
    return (
        <section className="profile-workspace" aria-labelledby="profile-workspace-title">
            <h2 id="profile-workspace-title">Workspace</h2>
            <p>Jump back into the areas you use most.</p>

            <nav className="profile-shortcuts" aria-label="Workspace shortcuts">
                {SHORTCUTS.map((shortcut) => (
                    <Link className="profile-shortcut" to={shortcut.href} key={shortcut.href}>
                        <span className="profile-shortcut-icon" aria-hidden="true">
                            <i className={`fa-solid ${shortcut.icon}`}></i>
                        </span>
                        <span className="profile-shortcut-copy">
                            <strong>{shortcut.title}</strong>
                            <small>{shortcut.description}</small>
                        </span>
                        <i className="fa-solid fa-arrow-right profile-shortcut-arrow" aria-hidden="true"></i>
                    </Link>
                ))}
            </nav>
        </section>
    );
}
