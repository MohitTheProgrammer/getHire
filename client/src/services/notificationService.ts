import api from "./api";

export type NotificationType = "candidate" | "interview" | "job" | "system";

export interface Notification {
  _id: string;
  title: string;
  description: string;
  type: NotificationType;
  path: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

interface NotificationsResponse {
  success: boolean;
  notifications: Notification[];
  unreadCount: number;
}

interface NotificationResponse {
  success: boolean;
  notification: Notification;
}

interface MessageResponse {
  success: boolean;
  message: string;
}

export interface NotificationsData {
  notifications: Notification[];
  unreadCount: number;
}

export async function getNotifications(): Promise<NotificationsData> {
  const response = await api.get<NotificationsResponse>("/notifications");

  return {
    notifications: response.data.notifications,
    unreadCount: response.data.unreadCount,
  };
}

export async function markNotificationRead(id: string): Promise<Notification> {
  const response = await api.patch<NotificationResponse>(
    `/notifications/${id}/read`,
  );

  return response.data.notification;
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.patch<MessageResponse>("/notifications/read-all");
}

export async function deleteNotification(id: string): Promise<void> {
  await api.delete<MessageResponse>(`/notifications/${id}`);
}

export async function clearNotifications(): Promise<void> {
  await api.delete<MessageResponse>("/notifications/clear");
}
