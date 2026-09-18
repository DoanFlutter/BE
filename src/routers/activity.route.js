import express from "express";

import {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
} from "../controllers/activity.controller.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";

const activityRouter = express.Router();

activityRouter.get("/", getActivities);

activityRouter.get("/:id", getActivityById);

activityRouter.post("/", roleMiddleware("admin"), createActivity);

activityRouter.put("/:id", roleMiddleware("admin"), updateActivity);

activityRouter.delete("/:id", roleMiddleware("admin"), deleteActivity);

export default activityRouter;
