// src/routes/subtaskRoutes.js
import express from "express";
import {
  createSubtask,
  getSubtasksByTask,
  updateSubtask,
  deleteSubtask,
} from "../controllers/subtaskController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createSubtask);
router.get("/task/:taskId", getSubtasksByTask);
router.put("/:id", updateSubtask);
router.delete("/:id", deleteSubtask);

export default router;
