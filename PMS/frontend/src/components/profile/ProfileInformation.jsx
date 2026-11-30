export default function ProfileInformation({ displayName, email }) {
    return (
        <>
            <section className="profile-identity" aria-label="Account identity">
                <span className="profile-avatar" id="profileAvatar" aria-hidden="true">
                    {displayName.trim().charAt(0).toUpperCase() || "U"}
                </span>
                <div className="profile-identity-copy">
                    <h2 id="profileName">{displayName}</h2>
                    <p id="profileEmail">{email}</p>
                </div>
                <span className="profile-status">
                    <span aria-hidden="true"></span>
                    Signed in
                </span>
            </section>

            <section className="profile-details" aria-label="Profile information">
                <div className="profile-detail">
                    <span className="profile-detail-icon" aria-hidden="true">
                        <i className="fa-solid fa-user"></i>
                    </span>
                    <div>
                        <span className="profile-detail-label">Full name</span>
                        <p id="profileFullName">{displayName}</p>
                    </div>
                </div>
                <div className="profile-detail">
                    <span className="profile-detail-icon" aria-hidden="true">
                        <i className="fa-solid fa-envelope"></i>
                    </span>
                    <div>
                        <span className="profile-detail-label">Email address</span>
                        <p id="profileDetailEmail">{email}</p>
                    </div>
                </div>
            </section>
        </>
    );
}
