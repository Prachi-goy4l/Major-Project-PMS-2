import { useCallback, useEffect, useRef, useState } from "react";
import NotificationDropdown from "./notification/NotificationDropdown";

const API_URL = "http://localhost:3000";
const TASKS_URL = `${API_URL}/tasks`;
const MEETINGS_URL = `${API_URL}/meetings`;
const NOTIFICATIONS_URL = `${API_URL}/notifications`;
const READ_STORAGE_KEY = "worksphere_read_notifications";

function getCurrentUser() {
    if (window.currentUser && typeof window.currentUser === "object") {
        return window.currentUser;
    }

    const possibleKeys = ["currentUser", "loggedInUser", "user", "loggedInUserId"];

    for (const key of possibleKeys) {
        const storedValue = localStorage.getItem(key);
        if (!storedValue) continue;

        try {
            const parsed = JSON.parse(storedValue);
            if (parsed && typeof parsed === "object") return parsed;
            if (typeof parsed === "string") return { id: parsed, name: parsed };
        } catch {
            return { id: storedValue, name: storedValue };
        }
    }

    return null;
}

function getUserIdentifiers(user) {
    if (!user) return [];

    return [user.id, user.userId, user.email, user.name, user.username]
        .filter((value) => value !== undefined && value !== null)
        .map((value) => String(value).trim().toLowerCase())
        .filter(Boolean);
}

function matchesUser(currentUser, value) {
    if (!currentUser || value === undefined || value === null) return false;

    const userIds = getUserIdentifiers(currentUser);

    if (Array.isArray(value)) {
        return value.some((item) => matchesUser(currentUser, item));
    }

    if (typeof value === "object") {
        return matchesUser(
            currentUser,
            value.id ?? value.userId ?? value.email ?? value.name ?? value.username
        );
    }

    return userIds.includes(String(value).trim().toLowerCase());
}

function getReadIds() {
    try {
        const saved = localStorage.getItem(READ_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
}

function saveReadIds(ids) {
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(ids));
}

function markAsRead(id) {
    const ids = getReadIds();
    const normalizedId = String(id);

    if (!ids.includes(normalizedId)) {
        ids.push(normalizedId);
        saveReadIds(ids);
    }
}

async function fetchList(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Notification data could not be loaded:", error);
        return [];
    }
}

function buildNotifications(user, tasks, meetings, savedNotifications) {
    const taskItems = tasks
        .filter((task) => matchesUser(user,
            task.assignedToUserId ?? task.assignedToId ?? task.assignedUserId ??
            task.assignedToEmail ?? task.assignedTo ?? task.assignee ?? task.assignedUser))
        .map((task) => ({
            id: `task-${task.id}`,
            type: "task",
            title: "Task assigned to you",
            message: task.title ?? task.taskName ?? task.name ?? "Untitled task",
            sourceId: task.id,
            date: task.updatedAt ?? task.createdAt ?? task.dueDate ?? null
        }));

    const meetingItems = meetings
        .filter((meeting) => matchesUser(user,
            meeting.attendees ?? meeting.participants ?? meeting.invitedUsers ??
            meeting.attendeeIds ?? meeting.participantIds ?? meeting.requiredAttendees ??
            meeting.attendeesList ?? []))
        .map((meeting) => ({
            id: `meeting-${meeting.id}`,
            type: "meeting",
            title: "Meeting you must attend",
            message: meeting.title ?? meeting.meetingName ?? meeting.name ?? "Scheduled meeting",
            sourceId: meeting.id,
            date: meeting.dateTime ?? meeting.startTime ?? meeting.date ?? meeting.updatedAt ?? null
        }));

    const savedItems = savedNotifications
        .filter((notification) => matchesUser(user,
            notification.userId ?? notification.recipientId ?? notification.recipientEmail ??
            notification.recipient ?? notification.user ?? null))
        .map((notification) => ({
            id: `saved-${notification.id}`,
            type: notification.type ?? "general",
            title: notification.title ?? "Notification",
            message: notification.message ?? notification.text ?? "",
            sourceId: notification.id,
            date: notification.createdAt ?? notification.date ?? null
        }));

    const unique = new Map();
    [...taskItems, ...meetingItems, ...savedItems].forEach((item) => {
        unique.set(String(item.id), item);
    });

    return Array.from(unique.values()).sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
    });
}

export default function NotificationBell() {
    const [items, setItems] = useState([]);
    const [, setReadTick] = useState(0);
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({});
    const bellRef = useRef(null);
    const dropdownRef = useRef(null);

    const loadNotifications = useCallback(async () => {
        const user = getCurrentUser();
        if (!user) {
            setItems([]);
            return;
        }

        const [tasks, meetings, savedNotifications] = await Promise.all([
            fetchList(TASKS_URL),
            fetchList(MEETINGS_URL),
            fetchList(NOTIFICATIONS_URL)
        ]);

        setItems(buildNotifications(user, tasks, meetings, savedNotifications));
    }, []);

    const positionDropdown = useCallback(() => {
        if (!bellRef.current) return;
        const rect = bellRef.current.getBoundingClientRect();

        setPosition({
            position: "fixed",
            top: `${Math.min(rect.bottom + 8, window.innerHeight - 120)}px`,
            right: `${Math.max(12, window.innerWidth - rect.right)}px`,
            left: "auto",
            zIndex: "9999"
        });
    }, []);

    useEffect(() => {
        loadNotifications();
        const timer = setInterval(loadNotifications, 30000);

        document.addEventListener("workSphereTasksChanged", loadNotifications);
        document.addEventListener("workSphereMeetingsChanged", loadNotifications);
        document.addEventListener("workSphereNotificationCreated", loadNotifications);

        const onStorage = (event) => {
            if (event.key === READ_STORAGE_KEY) {
                setReadTick((tick) => tick + 1);
            }
        };
        window.addEventListener("storage", onStorage);

        return () => {
            clearInterval(timer);
            document.removeEventListener("workSphereTasksChanged", loadNotifications);
            document.removeEventListener("workSphereMeetingsChanged", loadNotifications);
            document.removeEventListener("workSphereNotificationCreated", loadNotifications);
            window.removeEventListener("storage", onStorage);
        };
    }, [loadNotifications]);

    useEffect(() => {
        window.addEventListener("resize", positionDropdown);
        window.addEventListener("scroll", positionDropdown, true);

        return () => {
            window.removeEventListener("resize", positionDropdown);
            window.removeEventListener("scroll", positionDropdown, true);
        };
    }, [positionDropdown]);

    useEffect(() => {
        const onClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                bellRef.current &&
                !bellRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        };

        const onKeyDown = (event) => {
            if (event.key === "Escape") setOpen(false);
        };

        document.addEventListener("click", onClick);
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener("click", onClick);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, []);

    function toggleDropdown(event) {
        event.preventDefault();
        event.stopPropagation();
        if (!open) positionDropdown();
        setOpen((current) => !current);
    }

    function handleMarkAllAsRead() {
        const ids = getReadIds();

        items.forEach((item) => {
            if (!ids.includes(String(item.id))) ids.push(String(item.id));
        });

        saveReadIds(ids);
        setReadTick((tick) => tick + 1);
    }

    function handleMarkRead(event, id) {
        event.stopPropagation();
        markAsRead(id);
        setReadTick((tick) => tick + 1);
    }

    const readIds = getReadIds();
    const unreadCount = items.filter((item) => !readIds.includes(String(item.id))).length;

    return (
        <>
            <button
                className="layout-notifications"
                type="button"
                aria-label="Notifications"
                aria-expanded={open ? "true" : "false"}
                ref={bellRef}
                onClick={toggleDropdown}
            >
                <i className="fa-regular fa-bell" aria-hidden="true"></i>
                <span
                    className="layout-notification-count"
                    aria-live="polite"
                    aria-label={`${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
                    hidden={unreadCount === 0}
                >
                    {unreadCount > 99 ? "99+" : String(unreadCount)}
                </span>
            </button>

            <NotificationDropdown
                open={open}
                items={items}
                position={position}
                dropdownRef={dropdownRef}
                readIds={readIds}
                onMarkAllAsRead={handleMarkAllAsRead}
                onMarkRead={handleMarkRead}
            />
        </>
    );
}
