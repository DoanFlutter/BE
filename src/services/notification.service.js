import Notification from "../models/notification.model.js";
import Register from "../models/register.model.js";

export const getNotifications = userId => Notification.find({ user_id: userId }).sort({ createdAt: -1 }).lean();
export const unreadCount = userId => Notification.countDocuments({ user_id: userId, isRead: false });
export const markRead = (userId, id) => Notification.findOneAndUpdate({ _id: id, user_id: userId }, { isRead: true }, { new: true });
export const markAllRead = userId => Notification.updateMany({ user_id: userId, isRead: false }, { isRead: true });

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
  return documents.length;
};
