import { useEffect, useRef, useState } from "react";
import { Link } from "../../utils/router";

export default function LayoutAccount({ displayName, onSignOut }) {
    const [accountOpen, setAccountOpen] = useState(false);
    const accountRef = useRef(null);

    useEffect(() => {
        function onDocumentClick(event) {
            if (accountRef.current && !accountRef.current.contains(event.target)) {
                setAccountOpen(false);
            }
        }
        function onKeyDown(event) {
            if (event.key === "Escape") {
                setAccountOpen(false);
            }
        }
        document.addEventListener("click", onDocumentClick);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("click", onDocumentClick);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, []);

    return (
        <div className="layout-account" ref={accountRef}>
            <button
                className="layout-account-toggle"
                type="button"
                aria-expanded={accountOpen ? "true" : "false"}
                aria-haspopup="true"
                onClick={() => setAccountOpen(!accountOpen)}
            >
                <span className="layout-avatar" aria-hidden="true">
                    {displayName.charAt(0).toUpperCase()}
                </span>
                <span className="layout-user-name">{displayName}</span>
                <i className="fa-solid fa-chevron-down layout-user-chevron" aria-hidden="true"></i>
            </button>
            <div className="layout-account-menu" role="menu" hidden={!accountOpen}>
                <Link className="layout-profile-link" to="/profile" role="menuitem">
                    <i className="fa-solid fa-user" aria-hidden="true"></i>
                    Profile
                </Link>
                <button className="layout-signout" type="button" role="menuitem" onClick={onSignOut}>
                    <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                    Sign out
                </button>
            </div>
        </div>
    );
}
