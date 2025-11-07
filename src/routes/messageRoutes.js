// src/routes/messageRoutes.js
import express from "express";
import {
  sendMessage,
  getProjectMessages,
  deleteMessage,
} from "../controllers/messageController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", sendMessage);               // 💬 Send message
router.get("/:projectId", getProjectMessages); // 📜 Get all messages
router.delete("/:id", deleteMessage);        // 🗑️ Delete message

export default router;
