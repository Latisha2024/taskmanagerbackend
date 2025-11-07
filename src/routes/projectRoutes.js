import express from "express";
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMemberToProject,
  removeMemberFromProject,
} from "../controllers/projectController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect); // all routes require authentication

router.post("/", createProject);
router.get("/", getUserProjects);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

// member management
router.post("/:projectId/add-member", addMemberToProject);
router.post("/:projectId/remove-member", removeMemberFromProject);

export default router;
