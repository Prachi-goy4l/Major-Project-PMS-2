import { createPortal } from "react-dom";

export function formatNotificationDate(dateValue) {
    if (!dateValue) return "";

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

export function isNotificationRead(id, readIds) {
    return readIds.includes(String(id));
}

export default function NotificationDropdown({
    open,
    items,
    position,
    dropdownRef,
    readIds,
    onMarkAllAsRead,
    onMarkRead
}) {
    return createPortal(
        <section
            className="notification-dropdown"
            aria-label="Notifications"
            hidden={!open}
            style={position}
            ref={dropdownRef}
        >
            <div className="notification-header">
                <h3>Notifications</h3>
                <button
                    type="button"
                    className="notification-mark-all"
                    onClick={onMarkAllAsRead}
                >
                    Mark all as read
                </button>
            </div>

            <div className="notification-list">
                {items.map((item) => {
                    const read = isNotificationRead(item.id, readIds);
                    const icon = item.type === "task"
                        ? "✓"
                        : item.type === "meeting"
                            ? "◷"
                            : "•";

                    return (
                        <article
                            key={item.id}
                            className={`notification-item${read ? " is-read" : ""}`}
                        >
                            <span className="notification-item-icon">{icon}</span>
                            <div className="notification-item-content">
                                <strong>{item.title}</strong>
                                <p>{item.message}</p>
                                <small>{formatNotificationDate(item.date)}</small>
                            </div>
                            {!read && (
                                <button
                                    type="button"
                                    className="notification-mark-read"
                                    aria-label={`Mark ${item.title} as read`}
                                    onClick={(event) => onMarkRead(event, item.id)}
                                >
                                    Mark read
                                </button>
                            )}
                        </article>
                    );
                })}
            </div>

            <div className="notification-empty" hidden={items.length > 0}>
                You have no notifications.
            </div>
        </section>,
        document.body
    );
}
