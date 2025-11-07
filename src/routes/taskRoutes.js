// // src/routes/taskRoutes.js
// import express from "express";
// import {
//   createTask,
//   getTasksByProject,
//   getTaskById,
//   updateTask,
//   deleteTask,
//   updateTaskStatus,
// } from "../controllers/taskController.js";
// import { protect } from "../middlewares/authMiddleware.js";

// const router = express.Router();

// router.use(protect);

// router.post("/", createTask);
// router.get("/project/:projectId", getTasksByProject);
// router.get("/:id", getTaskById);
// router.put("/:id", updateTask);
// router.delete("/:id", deleteTask);
// router.patch("/:id/status", updateTaskStatus);

// export default router;
// src/routes/taskRoutes.js
import express from "express";
import {
  createTask,
  getTasksByProject,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
} from "../controllers/taskController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { validateIds } from "../middlewares/validateIds.js";

const router = express.Router();

router.use(protect);

// 🔒 Apply ID validation where IDs are used
router.post("/", validateIds, createTask);
router.get("/project/:projectId", validateIds, getTasksByProject);
router.get("/:id", validateIds, getTaskById);
router.put("/:id", validateIds, updateTask);
router.delete("/:id", validateIds, deleteTask);
router.patch("/:id/status", validateIds, updateTaskStatus);

export default router;

