import Notification from "../models/Notification.js";
import User from "../models/User.js";

type NotificationType = "candidate" | "interview" | "job" | "system";

type NotificationPreference =
  | "newApplications"
  | "interviewReminders"
  | "candidateUpdates"
  | "jobUpdates";

interface CreateNotificationInput {
  userId: string;
  preference: NotificationPreference;
  title: string;
  description: string;
  type: NotificationType;
  path: string;
}

export async function createNotification({
  userId,
  preference,
  title,
  description,
  type,
  path,
}: CreateNotificationInput): Promise<void> {
  try {
    const user = await User.findById(userId).select("notifications");

    if (!user) {
      return;
    }

    const notifications = user.get("notifications") as
      | Record<string, boolean>
      | undefined;

    if (notifications?.[preference] !== true) {
      return;
    }

    await Notification.create({
      userId,
      title,
      description,
      type,
      path,
    });
  } catch (error) {
    console.error("Notification creation failed:", error);
  }
}
