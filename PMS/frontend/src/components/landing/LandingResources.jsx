export default function LandingResources({ smoothScroll }) {
    return (
        <section className="resources-section" id="resources">
            <div className="resources-content">
                <span className="section-eyebrow">RESOURCES</span>
                <h2>Everything you need to get started</h2>
                <p>Explore WorkSphere&apos;s features and learn how to organize projects, coordinate tasks, and keep your team connected.</p>
                <div className="resource-links">
                    <a href="#features" onClick={smoothScroll}>
                        <i className="fa-solid fa-book-open"></i>
                        <span><strong>Documentation</strong><small>Explore the tools available in WorkSphere.</small></span>
                        <i className="fa-solid fa-arrow-right"></i>
                    </a>
                    <a href="#about" onClick={smoothScroll}>
                        <i className="fa-regular fa-circle-question"></i>
                        <span><strong>Help &amp; Information</strong><small>Learn more about the WorkSphere workspace.</small></span>
                        <i className="fa-solid fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        </section>
    );
}
