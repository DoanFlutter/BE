import Notification from "../models/notification.model.js";

export const getNotifications = userId => Notification.find({ user_id: userId }).sort({ createdAt: -1 }).lean();
export const unreadCount = userId => Notification.countDocuments({ user_id: userId, isRead: false });
export const markRead = (userId, id) => Notification.findOneAndUpdate({ _id: id, user_id: userId }, { isRead: true }, { new: true });
export const markAllRead = userId => Notification.updateMany({ user_id: userId, isRead: false }, { isRead: true });
