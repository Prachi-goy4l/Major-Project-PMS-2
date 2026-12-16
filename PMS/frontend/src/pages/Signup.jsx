import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import SignupForm from "../components/auth/SignupForm";
import axios from "axios";

export default function Signup() {
    const navigate = useNavigate();
    useEffect(() => {
        document.title = "WorkSphere - Sign Up";
    }, []);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        try {
            const response = await axios.get("https://worksphere-backend.onrender.com/users");
            const users = response.data;
            const existingUser = users.find(function (user) {
                return user.email.toLowerCase() === trimmedEmail.toLowerCase();
            });

            if (existingUser) {
                alert("An account with this email already exists.");
                return;
            }

            const newUser = {
                name: trimmedName,
                email: trimmedEmail,
                password: password,
                role: "Employee",
                projectIds: []
            };

            await axios.post("https://worksphere-backend.onrender.com/users", newUser);

            alert("Account created successfully!");
            navigate("/login");
        } catch (error) {
            console.error("Signup error:", error);

            alert(
                "Unable to connect to the server.\n" +
                "Please make sure JSON Server is running."
            );
        }
    }

    return (
        <AuthLayout
            pageClass="signup-page"
            welcomeTitle="Build Your"
            welcomeHighlight="Workspace"
            welcomeDescription="Create your account and start managing your projects today."
            actionIcon="fa-plus"
        >
            <SignupForm
                name={name}
                setName={setName}
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                showConfirmPassword={showConfirmPassword}
                setShowConfirmPassword={setShowConfirmPassword}
                onSubmit={handleSubmit}
            />
        </AuthLayout>
    );
}
