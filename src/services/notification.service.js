import Notification from "../models/notification.model.js";
import Register from "../models/register.model.js";
import { emitNotification } from "../configs/socket.js";

export const getNotifications = userId => Notification.find({ user_id: userId }).sort({ createdAt: -1 }).lean();
export const unreadCount = userId => Notification.countDocuments({ user_id: userId, isRead: false });
export const markRead = async (userId, id) => {
  const item = await Notification.findOneAndUpdate({ _id: id, user_id: userId }, { isRead: true }, { new: true });
  if (item) emitNotification(userId, "notification:changed");
  return item;
};
export const markAllRead = async userId => {
  const result = await Notification.updateMany({ user_id: userId, isRead: false }, { isRead: true });
  emitNotification(userId, "notification:changed");
  return result;
};

export const createNotification = async data => {
  const item = await Notification.create(data);
  emitNotification(item.user_id, "notification:new", { id: String(item._id), title: item.title });
  return item;
};

export const notifyRegisteredStudents = async (activityId, notification) => {
  const userIds = await Register.distinct('user_id', {
    activity_id: activityId,
    status: 'registered',
  });
  if (!userIds.length) return 0;
  const documents = await Notification.insertMany(userIds.map(userId => ({
    user_id: userId,
    activity_id: activityId,
    title: notification.title,
    message: notification.message,
    type: notification.type,
    isRead: false,
  })));
  for (const item of documents) emitNotification(item.user_id, 'notification:new', { id: String(item._id), title: item.title });
  return documents.length;
};
