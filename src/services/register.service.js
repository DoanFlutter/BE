import mongoose from "mongoose";
import Activity from "../models/activity.model.js";
import Register from "../models/register.model.js";

export const getMyRegisters = async (userId) => {
  return await Register.find({ user_id: userId })
    .populate("activity_id")
    .sort({ createdAt: -1 });
};

export const createRegister = async (userId, activityId) => {
  if (!mongoose.isValidObjectId(activityId)) throw new Error('Activity not found');
  const activity = await Activity.findById(activityId);

  if (!activity) {
    throw new Error("Activity not found");
  }

  if (["draft", "completed", "cancelled"].includes(activity.status)) {
    throw new Error("Activity is not available for registration");
  }

  if (activity.registration_deadline >= activity.start_time) {
    throw new Error("Registration deadline must be before activity start time");
  }

  if (new Date() > activity.registration_deadline) {
    throw new Error("Registration deadline has passed");
  }

  const existingRegister = await Register.findOne({
    user_id: userId,
    activity_id: activityId,
  });

  if (existingRegister?.status === "registered") {
    throw new Error("Already registered for this activity");
  }

  const registeredCount = await Register.countDocuments({
    activity_id: activityId,
    status: "registered",
  });

  if (registeredCount >= activity.max_participants) {
    throw new Error("Activity is full");
  }

  const registration = existingRegister
    ? await Register.findByIdAndUpdate(
        existingRegister._id,
        { status: "registered" },
        { new: true, runValidators: true }
      )
    : await Register.create({
        user_id: userId,
        activity_id: activityId,
      });

  return await registration.populate("activity_id");
};

export const cancelRegister = async (userId, activityId) => {
  if (!mongoose.isValidObjectId(activityId)) throw new Error('Registration not found');
  const registration = await Register.findOneAndUpdate(
    {
      user_id: userId,
      activity_id: activityId,
      status: "registered",
    },
    { status: "cancelled" },
    { new: true }
  );

  if (!registration) {
    throw new Error("Registration not found");
  }

  return registration;
};
