export function AuthField({ icon, label, id, children, trailing }) {
    return (
        <div className="input-group">
            <div className="input-icon">
                <i className={`fa-solid ${icon}`}></i>
            </div>
            <div className="input-content">
                <label htmlFor={id}>{label}</label>
                {children}
            </div>
            {trailing}
        </div>
    );
}

export function PasswordField({
    id,
    label,
    placeholder,
    value,
    onChange,
    visible,
    onToggle
}) {
    return (
        <AuthField
            icon="fa-lock"
            label={label}
            id={id}
            trailing={
                <span className="password-toggle" onClick={onToggle}>
                    <i className="fa-solid fa-eye"></i>
                </span>
            }
        >
            <input
                type={visible ? "text" : "password"}
                id={id}
                placeholder={placeholder}
                required
                value={value}
                onChange={onChange}
            />
        </AuthField>
    );
}
