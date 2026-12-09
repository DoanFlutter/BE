import mongoose from "mongoose";
import * as service from "../services/notification.service.js";

const handle = fn => async (req, res) => {
  try { await fn(req, res); }
  catch (error) { console.error(error); res.status(500).json({ message: "Internal server error" }); }
};
export const list = handle(async (req, res) => res.json({ data: await service.getNotifications(req.user.userId) }));
export const count = handle(async (req, res) => res.json({ data: { count: await service.unreadCount(req.user.userId) } }));
export const read = handle(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Notification not found" });
  const item = await service.markRead(req.user.userId, req.params.id);
  if (!item) return res.status(404).json({ message: "Notification not found" });
  res.json({ data: item });
});
export const readAll = handle(async (req, res) => {
  await service.markAllRead(req.user.userId);
  res.json({ message: "Notifications marked as read" });
});
