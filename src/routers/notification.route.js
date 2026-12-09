import express from "express";
import { list, count, read, readAll } from "../controllers/notification.controller.js";
const router = express.Router();
router.get("/", list);
router.get("/unread-count", count);
router.patch("/read-all", readAll);
router.patch("/:id/read", read);
export default router;
