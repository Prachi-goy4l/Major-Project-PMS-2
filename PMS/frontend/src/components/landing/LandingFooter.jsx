export default function LandingFooter({ smoothScroll }) {
    return (
        <footer className="footer">
            <div className="footer-top">
                <div className="footer-brand">
                    <a href="#home" className="logo" onClick={smoothScroll}>
                        <span className="logo-icon">◈</span>
                        <span>WorkSphere</span>
                    </a>
                    <p>Plan, collaborate, and deliver better projects together.</p>
                </div>
                <div className="footer-column">
                    <h4>Product</h4>
                    <a href="#features" onClick={smoothScroll}>Features</a>
                    <a href="#solutions" onClick={smoothScroll}>Solutions</a>
                    <a href="#features" onClick={smoothScroll}>Tasks &amp; Teams</a>
                </div>
                <div className="footer-column">
                    <h4>Company</h4>
                    <a href="#about" onClick={smoothScroll}>About Us</a>
                    <a href="#about" onClick={smoothScroll}>Contact Information</a>
                </div>
                <div className="footer-column">
                    <h4>Resources</h4>
                    <a href="#resources" onClick={smoothScroll}>Documentation</a>
                    <a href="#resources" onClick={smoothScroll}>Help &amp; Information</a>
                </div>
            </div>
            <div className="footer-bottom">
                <p>© 2026 WorkSphere. All rights reserved.</p>
            </div>
        </footer>
    );
}
