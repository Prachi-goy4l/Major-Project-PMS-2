import * as Fa6Icons from "react-icons/fa6";

function toPascalCase(value) {
    return value
        .split("-")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join("");
}

export default function AppIcon({ name, className = "", ...props }) {
    const iconClasses = String(name || className)
        .split(/\s+/)
        .filter((token) => token.startsWith("fa-"));
    const iconToken = iconClasses.find((token) => token !== "fa-solid" && token !== "fa-regular");

    let Icon = null;
    if (iconToken) {
        const iconName = toPascalCase(iconToken.replace(/^fa-/, ""));
        const isRegular = iconClasses.includes("fa-regular");
        Icon = Fa6Icons[`Fa${isRegular ? "Reg" : ""}${iconName}`]
            || Fa6Icons[`Fa${iconName}`]
            || null;
    }

    return (
        <i className={className} aria-hidden={props["aria-hidden"] ?? "true"} {...props}>
            {Icon ? <Icon /> : null}
        </i>
    );
}
