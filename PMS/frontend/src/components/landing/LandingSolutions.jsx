import { Link } from "../../utils/router";

export default function LandingSolutions() {
    return (
        <section className="cta-section" id="solutions">
            <div className="cta-content">
                <span>COLLABORATE WITH CONFIDENCE</span>
                <h2>WORK BETTER. TOGETHER.</h2>
                <p>Projects → Tasks → Teams → Communication → Reports</p>
                <Link to="/signup" className="cta-button">Start Managing</Link>
            </div>
        </section>
    );
}
