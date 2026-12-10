import { Link } from "../../utils/router";
import LayoutAccount from "./LayoutAccount";
import LayoutNavigation from "./LayoutNavigation";
import LayoutSearch from "./LayoutSearch";
import NotificationBell from "../NotificationBell";
import AppIcon from "../AppIcon";

export default function LayoutTopbar({
    links,
    activePage,
    isOverallNavigation,
    isOverallDashboard,
    menuOpen,
    onMenuToggle,
    displayName,
    onSignOut
}) {
    return (
        <div className="layout-topbar" role="banner">
            {isOverallNavigation ? (
                <>
                    <Link className="layout-brand" to="/">
                        <span className="layout-brand-icon" aria-hidden="true">
                            <AppIcon name="fa-solid fa-layer-group" />
                        </span>
                        <span>WorkSphere</span>
                    </Link>
                    <nav className="layout-portfolio-navigation" aria-label="Portfolio navigation">
                        <LayoutNavigation links={links} activePage={activePage} />
                    </nav>
                </>
            ) : (
                <button
                    className="layout-menu-toggle"
                    type="button"
                    aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={menuOpen ? "true" : "false"}
                    onClick={onMenuToggle}
                >
                    <AppIcon name="fa-solid fa-bars" />
                </button>
            )}

            <LayoutSearch isOverallDashboard={isOverallDashboard} />

            <div className="layout-user">
                <NotificationBell />
                <LayoutAccount displayName={displayName} onSignOut={onSignOut} />
            </div>
        </div>
    );
}
