import express from "express";

import {
  getActivities,
  getParticipants,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
} from "../controllers/activity.controller.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const activityRouter = express.Router();

activityRouter.get("/", getActivities);

activityRouter.get("/:id/participants", roleMiddleware("admin"), getParticipants);
activityRouter.get("/:id", getActivityById);

activityRouter.post(
  "/",
  roleMiddleware("admin"),
  upload.single("image"),
  createActivity
);

activityRouter.put(
  "/:id",
  roleMiddleware("admin"),
  upload.single("image"),
  updateActivity
);

activityRouter.delete("/:id", roleMiddleware("admin"), deleteActivity);

export default activityRouter;
