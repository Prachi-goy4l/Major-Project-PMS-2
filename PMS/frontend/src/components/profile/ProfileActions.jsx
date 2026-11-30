export default function ProfileActions({ onSignOut }) {
    return (
        <footer className="profile-actions">
            <div>
                <h2>Done for now?</h2>
                <p>Sign out of your WorkSphere account on this device.</p>
            </div>
            <button className="profile-signout" id="profileSignout" type="button" onClick={onSignOut}>
                <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                Sign out
            </button>
        </footer>
    );
}
