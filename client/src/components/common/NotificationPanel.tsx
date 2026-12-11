import { useCallback, useEffect, useState } from "react";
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
  RefreshCw,
} from "lucide-react";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearNotifications,
} from "../../services/notificationService";

import type {
  Notification,
  NotificationType,
} from "../../services/notificationService";

function formatNotificationTime(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently";
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const notificationDate = new Date(
    parsedDate.getFullYear(),
    parsedDate.getMonth(),
    parsedDate.getDate(),
  );

  const difference = today.getTime() - notificationDate.getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  if (difference === 0) {
    return `Today, ${parsedDate.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    })}`;
  }

  if (difference === oneDay) {
    return "Yesterday";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

const NotificationPanel = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getNotifications();

      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      console.error("Notification loading failed:", err);
      setError("Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (open) {
      void loadNotifications();
    }
  }, [open, loadNotifications]);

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

  const handleMarkRead = async (id: string) => {
    const notification = notifications.find((item) => item._id === id);

    if (!notification || notification.read) return;

    try {
      setActionLoading(true);

      await markNotificationRead(id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, read: true } : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Mark notification read failed:", err);
      setError("Unable to update notification.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      setActionLoading(true);
      setError("");

      await markAllNotificationsRead();

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true })),
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Mark all notifications read failed:", err);
      setError("Unable to update notifications.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const notification = notifications.find((item) => item._id === id);

    if (!notification) return;

    try {
      setActionLoading(true);
      setError("");

      await deleteNotification(id);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id),
      );

      if (!notification.read) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (err) {
      console.error("Delete notification failed:", err);
      setError("Unable to delete notification.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;

    try {
      setActionLoading(true);
      setError("");

      await clearNotifications();

      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error("Clear notifications failed:", err);
      setError("Unable to clear notifications.");
    } finally {
      setActionLoading(false);
    }
  };

  const openNotification = async (notification: Notification) => {
    if (!notification.read) {
      await handleMarkRead(notification._id);
    }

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
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
              <div>
                <h3 className="font-semibold text-[var(--text-primary)]">
                  Notifications
                </h3>

                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {unreadCount} unread notifications
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadNotifications()}
                  disabled={loading}
                  aria-label="Refresh notifications"
                  className="rounded-md p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-40"
                >
                  <RefreshCw
                    size={15}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                disabled={unreadCount === 0 || actionLoading}
                className="flex items-center gap-1.5 text-xs text-violet-500 transition hover:text-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck size={14} />
                Mark all as read
              </button>

              <button
                type="button"
                onClick={() => void handleClearAll()}
                disabled={notifications.length === 0 || actionLoading}
                className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] transition hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={13} />
                Clear all
              </button>
            </div>

            {/* Notification list */}
            <div className="max-h-[380px] overflow-y-auto">
              {loading && notifications.length === 0 ? (
                <div className="p-9 text-center">
                  <RefreshCw
                    size={22}
                    className="mx-auto animate-spin text-violet-500"
                  />

                  <p className="mt-3 text-sm text-[var(--text-secondary)]">
                    Loading notifications...
                  </p>
                </div>
              ) : error && notifications.length === 0 ? (
                <div className="p-9 text-center">
                  <Info size={24} className="mx-auto text-red-400" />

                  <p className="mt-3 text-sm text-[var(--text-secondary)]">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={() => void loadNotifications()}
                    className="mt-3 text-xs font-medium text-violet-500 hover:text-violet-400"
                  >
                    Try again
                  </button>
                </div>
              ) : notifications.length === 0 ? (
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
                      key={notification._id}
                      className={`flex gap-3 border-b border-[var(--border)] p-4 transition hover:bg-[var(--surface-hover)] ${
                        !notification.read ? "bg-violet-500/[0.04]" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => void openNotification(notification)}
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
                            {formatNotificationTime(notification.createdAt)}
                          </p>
                        </div>
                      </button>

                      <div className="flex h-fit shrink-0 items-center gap-1">
                        {!notification.read && (
                          <button
                            type="button"
                            aria-label="Mark as read"
                            title="Mark as read"
                            disabled={actionLoading}
                            onClick={() =>
                              void handleMarkRead(notification._id)
                            }
                            className="rounded-md p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-violet-500 disabled:opacity-40"
                          >
                            <Check size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          aria-label="Delete notification"
                          title="Delete notification"
                          disabled={actionLoading}
                          onClick={() => void handleDelete(notification._id)}
                          className="rounded-md p-1.5 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-500 disabled:opacity-40"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Error feedback */}
            {error && notifications.length > 0 && (
              <p className="border-t border-[var(--border)] px-4 py-2 text-xs text-red-400">
                {error}
              </p>
            )}

            {/* Footer */}
            <div className="border-t border-[var(--border)] p-3 text-center">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/settings");
                }}
                className="text-xs text-violet-500 transition hover:text-violet-400"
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
