import { Link } from "../../utils/router";

export default function LandingNavbar({
    navOpen,
    activeSection,
    setNavOpen,
    smoothScroll
}) {
    function navAnchor(id, label) {
        return (
            <a
                href={`#${id}`}
                className={activeSection === id ? "active" : undefined}
                onClick={(event) => {
                    smoothScroll(event);
                    setNavOpen(false);
                }}
            >
                {label}
            </a>
        );
    }

    return (
        <header className="navbar">
            <Link to="/" className="logo">
                <span className="logo-icon">
                    <i className="fa-solid fa-layer-group"></i>
                </span>
                <span className="logo-text">WorkSphere</span>
            </Link>

            <nav className={`nav-links${navOpen ? " open" : ""}`}>
                {navAnchor("features", "Features")}
                {navAnchor("solutions", "Solutions")}
                {navAnchor("resources", "Resources")}
                {navAnchor("about", "About Us")}
                <Link to="/login" onClick={() => setNavOpen(false)}>Login</Link>
                <Link to="/signup" className="nav-button" onClick={() => setNavOpen(false)}>Get Started</Link>
            </nav>

            <button
                className="mobile-menu-btn"
                id="mobileMenuBtn"
                aria-label="Toggle navigation"
                aria-expanded={navOpen ? "true" : "false"}
                onClick={() => setNavOpen((open) => !open)}
            >
                <i className={navOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars"}></i>
            </button>
        </header>
    );
}
