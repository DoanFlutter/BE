import express from "express";
import authRouter from "./auth.route.js";
import activityRouter from "./activity.route.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const mainRouter = express.Router();

mainRouter.use("/auth", authRouter);

mainRouter.use(authMiddleware);
mainRouter.use("/activities", activityRouter);
export default mainRouter;
