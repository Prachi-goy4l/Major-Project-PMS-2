import { useEffect, useState } from "react";
import AuthLayout from "../components/auth/AuthLayout";
import LoginForm from "../components/auth/LoginForm";
import "../styles/login.css";
import { navigate } from "../utils/router";
import { createSessionId } from "../utils/pms";

export default function Login() {
    useEffect(() => {
        document.title = "WorkSphere - Login";
    }, []);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const trimmedEmail = email.trim();
        const trimmedPassword = password.trim();

        try {
            const response = await fetch("http://localhost:3000/users");

            if (!response.ok) {
                alert("JSON Server is not running.");
                return;
            }

            const users = await response.json();
            const user = users.find(function (item) {
                return item.email === trimmedEmail && item.password === trimmedPassword;
            });

            if (user) {
                const authenticatedUser = {
                    ...user,
                    role: user.role === "Manager" ? "Manager" : "Employee",
                    projectIds: Array.isArray(user.projectIds) ? user.projectIds.map(String) : []
                };

                localStorage.setItem("loggedInUser", JSON.stringify(authenticatedUser));
                localStorage.setItem("pmsSession", JSON.stringify({
                    sessionId: createSessionId(),
                    startedAt: new Date().toISOString(),
                    userId: String(authenticatedUser.id),
                    role: authenticatedUser.role,
                    user: authenticatedUser
                }));

                navigate("/dashboard");
            } else {
                alert("Invalid email or password.");
            }
        } catch (error) {
            console.error(error);
            alert("Unable to connect to JSON Server.");
        }
    }

    return (
        <AuthLayout
            pageClass="login-page"
            welcomeTitle="Welcome"
            welcomeHighlight="Back"
            welcomeDescription="Login to your account and continue managing your projects with ease."
            actionIcon="fa-check"
        >
            <LoginForm
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                onSubmit={handleSubmit}
            />
        </AuthLayout>
    );
}
