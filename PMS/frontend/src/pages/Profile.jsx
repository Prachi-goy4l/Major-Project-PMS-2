import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import ProfileActions from "../components/profile/ProfileActions";
import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileInformation from "../components/profile/ProfileInformation";
import ProfileWorkspace from "../components/profile/ProfileWorkspace";
import PMS from "../utils/pms";

export default function Profile() {
    const navigate = useNavigate();
    useEffect(() => {
        document.title = "My Profile - WorkSphere";
    }, []);

    const [user] = useState(() => PMS.getSignedInUser());

    if (!user) {
        return null;
    }

    const displayName = user.name || "User";
    const email = user.email || "No email address on file";

    function handleSignOut() {
        PMS.signOut();
        navigate("/login");
    }

    return (
        <Layout activePage="profile">
            <main className="profile-page">
                <ProfileHeader />
                <article className="profile-card" aria-labelledby="profile-title">
                    <ProfileInformation displayName={displayName} email={email} />
                    <ProfileWorkspace />
                    <ProfileActions onSignOut={handleSignOut} />
                </article>
            </main>
        </Layout>
    );
}
