import express from "express";

import {
  getMyRegisters,
  createRegister,
  cancelRegister,
} from "../controllers/register.controller.js";

const registerRouter = express.Router();

registerRouter.get("/my", getMyRegisters);

registerRouter.post("/", createRegister);

registerRouter.delete("/:activityId", cancelRegister);

export default registerRouter;