import { Link } from "../../utils/router";

export default function LandingAbout() {
    return (
        <section className="about-section" id="about">
            <div className="about-content">
                <div className="about-icon"><i className="fa-solid fa-people-group"></i></div>
                <span className="section-eyebrow">ABOUT WORKSPHERE</span>
                <h2>Better teamwork starts with a better workspace.</h2>
                <p>
                    WorkSphere brings projects, tasks, team collaboration and
                    progress tracking together in one organized place, helping
                    teams stay aligned and work toward shared goals.
                </p>
                <Link to="/signup" className="primary-btn">Get Started</Link>
            </div>
        </section>
    );
}
