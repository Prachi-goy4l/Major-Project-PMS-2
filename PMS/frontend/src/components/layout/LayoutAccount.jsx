import { useEffect, useRef, useState } from "react";
import { Link } from "../../utils/router";
import AppIcon from "../AppIcon";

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
                <AppIcon name="fa-solid fa-chevron-down" className="layout-user-chevron" />
            </button>
            <div className="layout-account-menu" role="menu" hidden={!accountOpen}>
                <Link className="layout-profile-link" to="/profile" role="menuitem">
                    <AppIcon name="fa-solid fa-user" />
                    Profile
                </Link>
                <button className="layout-signout" type="button" role="menuitem" onClick={onSignOut}>
                    <AppIcon name="fa-solid fa-right-from-bracket" />
                    Sign out
                </button>
            </div>
        </div>
    );
}
