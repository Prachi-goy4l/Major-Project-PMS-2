import { Link } from "../../utils/router";
import { AuthField, PasswordField } from "./AuthFormField";

export default function SignupForm({
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    onSubmit
}) {
    return (
        <div className="signup-box">
            <div className="form-heading">
                <h2>Create Account</h2>
                <p>Join and start your journey</p>
            </div>
            <form id="signupForm" onSubmit={onSubmit}>
                <AuthField icon="fa-user" label="Full Name" id="name">
                    <input
                        type="text"
                        id="name"
                        placeholder="Enter your full name"
                        required
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                    />
                </AuthField>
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
                    placeholder="Create a password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    visible={showPassword}
                    onToggle={() => setShowPassword(!showPassword)}
                />
                <PasswordField
                    id="confirmPassword"
                    label="Confirm Password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    visible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                />
                <button type="submit">
                    <span>Sign Up</span>
                    <i className="fa-solid fa-arrow-right"></i>
                </button>
            </form>
            <p className="login-text">
                Already have an account?{" "}
                <Link to="/login">Login</Link>
            </p>
        </div>
    );
}
