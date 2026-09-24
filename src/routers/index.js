import express from "express";
import authRouter from "./auth.route.js";
import activityRouter from "./activity.route.js";
import categoryRouter from "./category.route.js";
import registerRouter from "./register.route.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const mainRouter = express.Router();

mainRouter.use("/auth", authRouter);

mainRouter.use(authMiddleware);
mainRouter.use("/activities", activityRouter);
mainRouter.use("/categories", categoryRouter);
mainRouter.use("/registers", registerRouter);
export default mainRouter;
