import mongoose from "mongoose";
import Activity from "../models/activity.model.js";
import Register from "../models/register.model.js";
import Category from "../models/category.model.js";

import { uploadImage } from "./cloudinary.service.js";
import { describeActivityChanges } from "./activity-change.js";
import { notifyRegisteredStudents } from "./notification.service.js";

const STUDENT_VISIBLE_STATUSES = ["ongoing", "completed", "cancelled"];

export const getActivities = async ({ search, categoryId, status, role, userId }) => {
  const filter = {};

  if (search) {
    filter.title = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  }

  if (categoryId) {
    filter.category_id = categoryId;
  }

  if (role === "admin") {
    if (status) filter.status = status;
  } else {
    filter.status = STUDENT_VISIBLE_STATUSES.includes(status)
      ? status
      : "ongoing";
  }

  const activities = await Activity.find(filter).populate("category_id").sort({ start_time: 1 });
  return Promise.all(activities.map(activity => withRegistration(activity, userId)));
};

export const getActivityById = async (activityId, role, userId) => {
  if (!mongoose.isValidObjectId(activityId)) throw new Error('Activity not found');
  const activity = await Activity.findById(activityId).populate("category_id");

  if (!activity || (role !== 'admin' && activity.status === 'draft')) {
    throw new Error("Activity not found");
  }

  return withRegistration(activity, userId);
};

const withRegistration = async (activity, userId) => {
  const [count, mine] = await Promise.all([
    Register.countDocuments({ activity_id: activity._id, status: 'registered' }),
    userId ? Register.exists({ activity_id: activity._id, user_id: userId, status: 'registered' }) : null,
  ]);
  return { ...activity.toObject(), registered_count: count, is_registered: Boolean(mine) };
};

export const createActivity = async (data, file) => {
  data = pickActivityFields(data);
  await validateActivity(data);
  if (file) {
    const result = await uploadImage(file);

    data.image_url = result.secure_url;
  }

  return await Activity.create(data);
};

export const updateActivity = async (activityId, data, file) => {
  if (!mongoose.isValidObjectId(activityId)) throw new Error("Activity not found");
  const activity = await Activity.findById(activityId);

  if (!activity) {
    throw new Error("Activity not found");
  }

  const before = activity.toObject();
  data = pickActivityFields(data);
  await validateActivity({ ...activity.toObject(), ...data });
  const count = await Register.countDocuments({ activity_id: activityId, status: 'registered' });
  if (Number(data.max_participants ?? activity.max_participants) < count) throw badRequest('Số lượng tối đa không được nhỏ hơn số sinh viên đã đăng ký');
  if (file) {
    const result = await uploadImage(file);
    data.image_url = result.secure_url;
  }
  Object.assign(activity, data);
  await activity.save();
  const notification = describeActivityChanges(before, activity.toObject());
  let notificationCount = 0;
  let notificationWarning = null;
  if (notification) {
    try {
      notificationCount = await notifyRegisteredStudents(activity._id, notification);
    } catch (error) {
      console.error('Activity notification failed:', error.message);
      notificationWarning = 'Đã lưu hoạt động nhưng chưa xác nhận gửi đủ thông báo.';
    }
  }
  return { activity, notificationCount, notificationWarning };
};

export const deleteActivity = async (activityId) => {
  const activity = await Activity.findById(activityId);

  if (!activity) {
    throw new Error("Activity not found");
  }

  await Register.deleteMany({
    activity_id: activityId,
  });

  await Activity.findByIdAndDelete(activityId);
};

const badRequest = message => Object.assign(new Error(message), { status: 400 });
const fields = ['category_id', 'title', 'description', 'content', 'image_url', 'location', 'start_time', 'end_time', 'registration_deadline', 'max_participants', 'status'];
const pickActivityFields = data => Object.fromEntries(fields.filter(key => Object.hasOwn(data, key)).map(key => [key, data[key]]));

const validateActivity = async data => {
  if (!mongoose.isValidObjectId(data.category_id) || !await Category.exists({ _id: data.category_id })) throw badRequest('Danh mục không hợp lệ');
  for (const key of ['title', 'content', 'location']) {
    if (typeof data[key] !== 'string' || !data[key].trim()) throw badRequest('Vui lòng nhập đầy đủ tiêu đề, nội dung và địa điểm');
  }
  const start = new Date(data.start_time), end = new Date(data.end_time), deadline = new Date(data.registration_deadline);
  if ([start, end, deadline].some(d => !Number.isFinite(d.getTime())) || !(deadline < start && start < end)) throw badRequest('Hạn đăng ký phải trước giờ bắt đầu và giờ kết thúc phải sau giờ bắt đầu');
  if (!Number.isInteger(Number(data.max_participants)) || Number(data.max_participants) < 1) throw badRequest('Số lượng tối đa phải là số nguyên dương');
  if (data.status != null && !['draft', 'ongoing', 'completed', 'cancelled'].includes(data.status)) throw badRequest('Trạng thái không hợp lệ');
  if (data.image_url && (typeof data.image_url !== 'string' || !/^https?:\/\//i.test(data.image_url))) throw badRequest('URL hình ảnh không hợp lệ');
};

export const getParticipants = async activityId => {
  if (!mongoose.isValidObjectId(activityId) || !await Activity.exists({ _id: activityId })) throw new Error('Activity not found');
  const rows = await Register.find({ activity_id: activityId, status: 'registered' })
    .populate({ path: 'user_id', select: 'student_code full_name email phone role', match: { role: 'student' } })
    .sort({ updatedAt: -1 }).lean();
  return rows.filter(row => row.user_id).map(row => ({
    id: row._id, student: row.user_id, registered_at: row.updatedAt ?? row.createdAt,
  }));
};
