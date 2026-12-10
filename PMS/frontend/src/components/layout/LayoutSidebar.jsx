import { Link } from "../../utils/router";
import LayoutNavigation from "./LayoutNavigation";
import AppIcon from "../AppIcon";

export default function LayoutSidebar({ links, activePage, onNavigate }) {
    return (
        <aside className="layout-sidebar" aria-label="Main sidebar">
            <Link className="layout-brand" to="/" onClick={onNavigate}>
                <span className="layout-brand-icon" aria-hidden="true">
                    <AppIcon name="fa-solid fa-layer-group" />
                </span>
                <span>WorkSphere</span>
            </Link>
            <nav className="layout-navigation" aria-label="Main navigation">
                <LayoutNavigation
                    links={links}
                    activePage={activePage}
                    withIcons
                    onNavigate={onNavigate}
                />
            </nav>
            <div className="layout-tagline">Plan <span>|</span> Organize <span>|</span> Achieve</div>
        </aside>
    );
}
