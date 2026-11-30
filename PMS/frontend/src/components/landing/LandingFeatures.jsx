import { useEffect, useRef, useState } from "react";

const features = [
    { icon: "fa-solid fa-layer-group", title: "Projects", text: "Manage projects, deadlines and progress from one organized workspace." },
    { icon: "fa-solid fa-check", title: "Tasks", text: "Track work, assign tasks and monitor task completion easily." },
    { icon: "fa-solid fa-users", title: "Teams", text: "Organize team members and keep everyone connected." },
    { icon: "fa-regular fa-comments", title: "Communication", text: "Stay connected with your team through project-based communication." },
    { icon: "fa-regular fa-calendar", title: "Calendar", text: "Never miss deadlines, meetings or important project events." },
    { icon: "fa-solid fa-chart-column", title: "Reports", text: "Understand project progress with clear and useful reports." }
];

function FeatureCard({ icon, title, text }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return undefined;

        if (!("IntersectionObserver" in window)) {
            setVisible(true);
            return undefined;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return (
        <article className={`feature-card${visible ? " visible" : ""}`} ref={ref}>
            <div className="feature-icon"><i className={icon}></i></div>
            <h3>{title}</h3>
            <p>{text}</p>
        </article>
    );
}

export default function LandingFeatures() {
    return (
        <section className="features-section" id="features">
            <div className="section-heading">
                <span>POWERFUL FEATURES</span>
                <h2>EVERYTHING YOUR TEAM NEEDS</h2>
                <p>Everything you need to organize work and deliver projects together.</p>
            </div>
            <div className="features-grid">
                {features.map((feature) => (
                    <FeatureCard key={feature.title} {...feature} />
                ))}
            </div>
        </section>
    );
}
