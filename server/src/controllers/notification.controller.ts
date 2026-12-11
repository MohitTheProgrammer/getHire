import type { Request, Response } from "express";
import mongoose from "mongoose";

import Notification from "../models/Notification.js";

export async function getNotifications(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const userId = req.user!.id;

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const unreadCount = await Notification.countDocuments({
      userId,
      read: false,
    });

    res.status(200).json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
}

export async function markNotificationRead(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
      return;
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId: req.user!.id },
      { $set: { read: true } },
      { new: true },
    );

    if (!notification) {
      res.status(404).json({
        success: false,
        message: "Notification not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    console.error("Mark notification read error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
}

export async function markAllNotificationsRead(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await Notification.updateMany(
      { userId: req.user!.id, read: false },
      { $set: { read: true } },
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notifications",
    });
  }
}

export async function deleteNotification(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
      return;
    }

    const notification = await Notification.findOneAndDelete({
      _id: id,
      userId: req.user!.id,
    });

    if (!notification) {
      res.status(404).json({
        success: false,
        message: "Notification not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete notification",
    });
  }
}

export async function clearNotifications(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await Notification.deleteMany({ userId: req.user!.id });

    res.status(200).json({
      success: true,
      message: "Notifications cleared successfully",
    });
  } catch (error) {
    console.error("Clear notifications error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to clear notifications",
    });
  }
}
