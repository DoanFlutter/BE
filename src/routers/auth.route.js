import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";

import { register, login, logout, me, updateMe, changePassword } from "../controllers/auth.controller.js";

const authRouter = express.Router();

authRouter.post("/register", authMiddleware, roleMiddleware("admin"), register);
authRouter.post("/login", login);
authRouter.post("/logout", authMiddleware, logout);
authRouter.get("/me", authMiddleware, me);
authRouter.patch("/me", authMiddleware, updateMe);
authRouter.post("/change-password", authMiddleware, changePassword);

export default authRouter;
