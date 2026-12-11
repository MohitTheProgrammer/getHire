import { Router } from "express";

import { protect } from "../middleware/auth.middleware.js";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearNotifications,
} from "../controllers/notification.controller.js";

const router = Router();

router.use(protect);

router.get("/", getNotifications);
router.patch("/read-all", markAllNotificationsRead);
router.patch("/:id/read", markNotificationRead);
router.delete("/clear", clearNotifications);
router.delete("/:id", deleteNotification);

export default router;
