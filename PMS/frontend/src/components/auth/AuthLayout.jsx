function AuthIllustration({ actionIcon }) {
    return (
        <div className="illustration">
            <div className="illustration-glow"></div>
            <div className="dashboard-window">
                <div className="window-top">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <div className="dashboard-content">
                    <div className="dashboard-sidebar">
                        <div className="mini-user blue">
                            <i className="fa-solid fa-user"></i>
                        </div>
                        <div className="mini-user purple">
                            <i className="fa-solid fa-user"></i>
                        </div>
                        <div className="mini-user light">
                            <i className="fa-solid fa-user"></i>
                        </div>
                    </div>
                    <div className="dashboard-lines">
                        <div className="line long"></div>
                        <div className="line medium"></div>
                        <div className="line long"></div>
                        <div className="line short"></div>
                        <div className="line medium"></div>
                        <div className="line long"></div>
                    </div>
                    <div className="add-circle">
                        <i className={`fa-solid ${actionIcon}`}></i>
                    </div>
                </div>
            </div>
            <div className="plant plant-left">
                <div className="leaf leaf-one"></div>
                <div className="leaf leaf-two"></div>
                <div className="stem"></div>
            </div>
            <div className="plant plant-right">
                <div className="leaf leaf-one"></div>
                <div className="leaf leaf-two"></div>
                <div className="stem"></div>
            </div>
        </div>
    );
}

export default function AuthLayout({
    pageClass,
    welcomeTitle,
    welcomeHighlight,
    welcomeDescription,
    actionIcon,
    children
}) {
    return (
        <div className={pageClass}>
            <div className="left-section">
                <div className="brand">
                    <div className="brand-logo">
                        <i className="fa-solid fa-layer-group"></i>
                    </div>
                    <div className="brand-name">
                        <span>WorkSphere</span>
                    </div>
                </div>
                <div className="welcome-section">
                    <h1>
                        {welcomeTitle}
                        <span>{welcomeHighlight}</span>
                    </h1>
                    <p>{welcomeDescription}</p>
                </div>
                <AuthIllustration actionIcon={actionIcon} />
            </div>
            <div className="right-section">{children}</div>
        </div>
    );
}
