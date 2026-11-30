import { Link } from "../../utils/router";
import { AuthField, PasswordField } from "./AuthFormField";

export default function LoginForm({
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    onSubmit
}) {
    return (
        <div className="login-box">
            <div className="form-heading">
                <h2>Welcome Back</h2>
                <p>Login to continue your journey</p>
            </div>
            <form id="loginForm" onSubmit={onSubmit}>
                <AuthField icon="fa-envelope" label="Email Address" id="email">
                    <input
                        type="email"
                        id="email"
                        placeholder="Enter your email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                    />
                </AuthField>
                <PasswordField
                    id="password"
                    label="Password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    visible={showPassword}
                    onToggle={() => setShowPassword(!showPassword)}
                />
                <button type="submit">
                    <span>Login</span>
                    <i className="fa-solid fa-arrow-right"></i>
                </button>
            </form>
            <p className="signup-text">
                Don't have an account?{" "}
                <Link to="/signup">Sign Up</Link>
            </p>
        </div>
    );
}
