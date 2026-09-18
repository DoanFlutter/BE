import Activity from "../models/activity.model.js";
import Register from "../models/register.model.js";

export const getActivities = async (search, categoryId, status) => {
  const filter = {};

  if (search) {
    filter.title = {
      $regex: search,
      $options: "i",
    };
  }

  if (categoryId) {
    filter.category_id = categoryId;
  }

  if (status) {
    filter.status = status;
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

export const createActivity = async (data) => {
  return await Activity.create(data);
};

export const updateActivity = async (activityId, data) => {
  const activity = await Activity.findByIdAndUpdate(activityId, data, {
    new: true,
    runValidators: true,
  });

  if (!activity) {
    throw new Error("Activity not found");
  }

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
