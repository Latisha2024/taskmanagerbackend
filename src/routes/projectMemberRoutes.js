// src/routes/projectMemberRoutes.js
import express from "express";
import {
  addMemberToProject,
  getProjectMembers,
  removeMember,
} from "../controllers/projectMemberController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", addMemberToProject); // Add member
router.get("/:projectId", getProjectMembers); // List members
router.delete("/:id", removeMember); // Remove member

export default router;
