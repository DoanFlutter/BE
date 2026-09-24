import express from "express";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";

const categoryRouter = express.Router();

categoryRouter.get("/", getCategories);

categoryRouter.post("/", roleMiddleware("admin"), createCategory);

categoryRouter.put("/:id", roleMiddleware("admin"), updateCategory);

categoryRouter.delete("/:id", roleMiddleware("admin"), deleteCategory);

export default categoryRouter;