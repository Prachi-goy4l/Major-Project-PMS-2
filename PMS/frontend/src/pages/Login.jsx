import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import LoginForm from "../components/auth/LoginForm";
import { createSessionId } from "../utils/pms";
import axios from "axios";

export default function Login() {
    const navigate = useNavigate();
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
            const response = await axios.get("https://worksphere-backend.onrender.com/users");
            const users = response.data;
            if (!Array.isArray(users)) {
                console.error("Invalid users response from backend:", users);
                alert("The backend returned an invalid response. Restart the Spring Boot backend and try again.");
                return;
            }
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
            console.error("Login request failed:", error);
            alert("Unable to connect to the backend API. Make sure Spring Boot is running on port 3000.");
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
