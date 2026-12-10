import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PMS from "../utils/pms";
import LayoutSidebar from "./layout/LayoutSidebar";
import LayoutTopbar from "./layout/LayoutTopbar";
import { resetSearchCache } from "./layout/searchCache";

export default function Layout({ activePage, children }) {
    const navigate = useNavigate();
    const projectId = PMS.projectIdFromUrl();
    const isOverallDashboard = activePage === "dashboard";
    const isProjectsPage = activePage === "projects" && !projectId;
    const isOverallNavigation = isOverallDashboard || isProjectsPage;
    const isProjectDashboard = activePage === "project-dashboard";
    const isProjectWorkspace = Boolean(projectId);

    const links = isOverallNavigation
        ? [
            { page: "dashboard", label: "Overall Dashboard", href: "/dashboard", icon: "fa-house" },
            { page: "projects", label: "Projects", href: "/projects", icon: "fa-folder" }
        ]
        : isProjectWorkspace
            ? [
                { page: "home", label: "Home", href: "/dashboard", icon: "fa-house" },
                { page: "project-dashboard", label: "Project Dashboard", href: PMS.urlForPage("project-dashboard.html", projectId), icon: "fa-house" },
                { page: "tasks", label: "Tasks", href: PMS.urlForPage("tasks.html", projectId), icon: "fa-square-check" },
                { page: "team", label: "Team", href: PMS.urlForPage("team.html", projectId), icon: "fa-users" },
                { page: "meetings", label: "Meetings", href: PMS.urlForPage("meetings.html", projectId), icon: "fa-calendar-days" },
                { page: "notes", label: "Notes", href: PMS.urlForPage("notes.html", projectId), icon: "fa-calendar-days" }
            ]
            : [
                { page: "dashboard", label: "Dashboard", href: "/dashboard", icon: "fa-house" },
                { page: "projects", label: "Projects", href: "/projects", icon: "fa-folder" }
            ];

    const [menuOpen, setMenuOpen] = useState(false);
    const signedInUser = PMS.getUser();
    const displayName = signedInUser && signedInUser.name ? signedInUser.name : "Admin";

    useEffect(() => {
        const classMap = {
            "layout-portfolio": isOverallNavigation,
            "layout-overall-dashboard": isOverallDashboard,
            "layout-project-dashboard": isProjectDashboard
        };
        const names = Object.keys(classMap).filter((name) => classMap[name]);
        names.forEach((name) => document.body.classList.add(name));
        return () => names.forEach((name) => document.body.classList.remove(name));
    }, [isOverallNavigation, isOverallDashboard, isProjectDashboard]);

    useEffect(() => {
        resetSearchCache();
        return () => {
            document.body.classList.remove("layout-menu-open");
        };
    }, []);

    useEffect(() => {
        document.body.classList.toggle("layout-menu-open", menuOpen);
    }, [menuOpen]);

    function handleSignOut() {
        PMS.signOut();
        navigate("/login");
    }

    return (
        <>
            {!isOverallNavigation && (
                <LayoutSidebar
                    links={links}
                    activePage={activePage}
                    onNavigate={() => setMenuOpen(false)}
                />
            )}
            <LayoutTopbar
                links={links}
                activePage={activePage}
                isOverallNavigation={isOverallNavigation}
                isOverallDashboard={isOverallDashboard}
                menuOpen={menuOpen}
                onMenuToggle={() => setMenuOpen((open) => !open)}
                displayName={displayName}
                onSignOut={handleSignOut}
            />
            <div className="layout-main">{children}</div>
        </>
    );
}
