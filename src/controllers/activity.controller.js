import * as activityService from "../services/activity.service.js";

export const getActivities = async (req, res) => {
  try {
    const { search, categoryId, status } = req.query;

    const activities = await activityService.getActivities({
      search,
      categoryId,
      status,
      role: req.user.role,
      userId: req.user.userId,
    });

    return res.status(200).json({
      data: activities,
    });
  } catch (error) {
    console.error("getActivities error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getActivityById = async (req, res) => {
  try {
    const activity = await activityService.getActivityById(req.params.id, req.user.role, req.user.userId);

    return res.status(200).json({
      data: activity,
    });
  } catch (error) {
    if (error.status === 400 || error.name === "ValidationError" || error.name === "CastError") return res.status(400).json({ message: error.message });
    if (error.message === "Activity not found") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createActivity = async (req, res) => {
  try {
    const activity = await activityService.createActivity(req.body, req.file);

    return res.status(201).json({
      message: "Activity created successfully",
      data: activity,
    });
  } catch (error) {
    if (error.status === 400 || error.name === "ValidationError" || error.name === "CastError") return res.status(400).json({ message: error.message });
    console.error("createActivity error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateActivity = async (req, res) => {
  try {
    const { activity, notificationCount, notificationWarning } = await activityService.updateActivity(
      req.params.id,
      req.body,
      req.file
    );

    return res.status(200).json({
      message: "Activity updated successfully",
      data: activity,
      notification_count: notificationCount,
      notification_warning: notificationWarning,
    });
  } catch (error) {
    if (error.status === 400 || error.name === "ValidationError" || error.name === "CastError") return res.status(400).json({ message: error.message });
    if (error.message === "Activity not found") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const deleteActivity = async (req, res) => {
  try {
    await activityService.deleteActivity(req.params.id);

    return res.status(200).json({
      message: "Activity deleted successfully",
    });
  } catch (error) {
    if (error.message === "Activity not found") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getParticipants = async (req, res) => {
  try {
    return res.json({ data: await activityService.getParticipants(req.params.id) });
  } catch (error) {
    if (error.message === "Activity not found") return res.status(404).json({ message: error.message });
    return res.status(500).json({ message: "Internal server error" });
  }
};
