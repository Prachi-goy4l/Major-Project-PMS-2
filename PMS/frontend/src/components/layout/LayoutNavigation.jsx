import { Link } from "../../utils/router";

export default function LayoutNavigation({ links, activePage, withIcons, onNavigate }) {
    return (
        <ul>
            {links.map(function (link) {
                const current = link.page === activePage;
                return (
                    <li key={link.page}>
                        <Link
                            to={link.href}
                            className={current ? "active" : undefined}
                            aria-current={current ? "page" : undefined}
                            onClick={onNavigate}
                        >
                            {withIcons ? (
                                <>
                                    <i className={`fa-solid ${link.icon}`} aria-hidden="true"></i>
                                    <span>{link.label}</span>
                                </>
                            ) : (
                                link.label
                            )}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
