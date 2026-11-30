import { useState } from "react";
import { Link } from "../../utils/router";

const previewData = {
    Projects: [
        ["Website Development", "In Progress"],
        ["Mobile App Design", "In Progress"],
        ["PMS Development", "Completed"]
    ],
    Tasks: [
        ["Design Dashboard", "In Progress"],
        ["Database Schema", "In Progress"],
        ["Test Authentication", "Completed"]
    ],
    Team: [
        ["Development Team", "Active"],
        ["Design Team", "Active"],
        ["Project Management", "Active"]
    ]
};

export default function LandingHero({ smoothScroll }) {
    const [previewTab, setPreviewTab] = useState("Projects");

    return (
        <section className="hero" id="home">
            <div className="hero-content">
                <span className="hero-label">PROJECT MANAGEMENT</span>
                <h1>
                    Plan. Collaborate. Track.<br />
                    Deliver better projects together.
                </h1>
                <p>
                    Manage projects, tasks, teams and communication from
                    one simple and powerful workspace.
                </p>
                <div className="hero-buttons">
                    <Link to="/signup" className="primary-btn">Get Started</Link>
                    <a href="#features" className="secondary-btn" onClick={smoothScroll}>Explore Features</a>
                </div>
            </div>

            <div className="dashboard-preview">
                <div className="preview-header">
                    <span className="preview-title">Dashboard Preview</span>
                    <div className="preview-dots"><span></span><span></span><span></span></div>
                </div>

                <div className="preview-tabs">
                    {Object.keys(previewData).map((tab) => (
                        <button
                            key={tab}
                            className={previewTab === tab ? "active" : undefined}
                            type="button"
                            onClick={() => setPreviewTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="preview-line"></div>
                {previewData[previewTab].map(([name, status]) => (
                    <div className="project-item" key={name}>
                        <span className="project-icon">▰</span>
                        <span className="preview-item-name">{name}</span>
                        <span className="project-status">{status}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
