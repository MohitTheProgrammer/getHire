import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  X,
  BriefcaseBusiness,
  CalendarDays,
  UserPlus,
  Info,
} from "lucide-react";

type NotificationType = "candidate" | "interview" | "job" | "system";

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: NotificationType;
  read: boolean;
  path: string;
}

const initialNotifications: Notification[] = [
  {
    id: "NOT-001",
    title: "New candidate added",
    description: "Alex Morgan was added to your candidate pipeline.",
    time: "Today",
    type: "candidate",
    read: false,
    path: "/candidates",
  },
  {
    id: "NOT-002",
    title: "Interview scheduled",
    description: "Technical interview with Sarah Wilson is scheduled.",
    time: "Today",
    type: "interview",
    read: false,
    path: "/interviews",
  },
  {
    id: "NOT-003",
    title: "Job opening updated",
    description: "Senior React Developer is currently active.",
    time: "Yesterday",
    type: "job",
    read: true,
    path: "/jobs",
  },
  {
    id: "NOT-004",
    title: "Welcome to getHire",
    description: "Explore your recruitment dashboard and features.",
    time: "Earlier",
    type: "system",
    read: true,
    path: "/",
  },
];

const NotificationPanel = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  const navigate = useNavigate();

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
  };

  const markRead = (id: string) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "candidate":
        return UserPlus;
      case "interview":
        return CalendarDays;
      case "job":
        return BriefcaseBusiness;
      default:
        return Info;
    }
  };

  const openNotification = (notification: Notification) => {
    markRead(notification.id);
    setOpen(false);
    navigate(notification.path);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
      >
        <Bell size={18} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-600 px-1 text-[9px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
              <div>
                <h3 className="font-semibold text-[var(--text-primary)]">
                  Notifications
                </h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {unreadCount} unread notifications
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="flex items-center gap-1.5 text-xs text-violet-500 hover:text-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck size={14} />
                Mark all as read
              </button>

              <button
                type="button"
                onClick={clearAll}
                disabled={notifications.length === 0}
                className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={13} />
                Clear all
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-9 text-center">
                  <Bell
                    size={24}
                    className="mx-auto text-[var(--text-muted)]"
                  />
                  <p className="mt-3 text-sm text-[var(--text-secondary)]">
                    You're all caught up
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    New notifications will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const Icon = getIcon(notification.type);

                  return (
                    <div
                      key={notification.id}
                      className={`flex gap-3 border-b border-[var(--border)] p-4 transition hover:bg-[var(--surface-hover)] ${
                        !notification.read ? "bg-violet-500/[0.04]" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => openNotification(notification)}
                        className="flex min-w-0 flex-1 gap-3 text-left"
                      >
                        <div className="mt-0.5 h-fit rounded-lg bg-violet-500/10 p-2 text-violet-500">
                          <Icon size={16} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                              {notification.title}
                            </p>

                            {!notification.read && (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                            )}
                          </div>

                          <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                            {notification.description}
                          </p>

                          <p className="mt-2 text-[10px] text-[var(--text-muted)]">
                            {notification.time}
                          </p>
                        </div>
                      </button>

                      {!notification.read && (
                        <button
                          type="button"
                          aria-label="Mark as read"
                          title="Mark as read"
                          onClick={() => markRead(notification.id)}
                          className="h-fit rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                        >
                          <Check size={14} />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-[var(--border)] p-3 text-center">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/settings");
                }}
                className="text-xs text-violet-500 hover:text-violet-400"
              >
                Notification preferences
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationPanel;
