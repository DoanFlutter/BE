import Activity from "../models/activity.model.js";
import Register from "../models/register.model.js";

import { uploadImage } from "./cloudinary.service.js";

const STUDENT_VISIBLE_STATUSES = ["ongoing", "completed", "cancelled"];

export const getActivities = async ({ search, categoryId, status, role }) => {
  const filter = {};

  if (search) {
    filter.title = { $regex: search, $options: "i" };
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

  return await Activity.find(filter)
    .populate("category_id")
    .sort({ start_time: 1 });
};

export const getActivityById = async (activityId) => {
  const activity = await Activity.findById(activityId).populate("category_id");

  if (!activity) {
    throw new Error("Activity not found");
  }

  return activity;
};

export const createActivity = async (data, file) => {
  if (file) {
    const result = await uploadImage(file);

    data.image_url = result.secure_url;
  }

  return await Activity.create(data);
};

export const updateActivity = async (activityId, data, file) => {
  const activity = await Activity.findById(activityId);

  if (!activity) {
    throw new Error("Activity not found");
  }

  if (file) {
    const result = await uploadImage(file);

    data.image_url = result.secure_url;
  }

  Object.assign(activity, data);

  await activity.save();

  return activity;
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
