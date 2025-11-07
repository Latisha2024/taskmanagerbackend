import express from "express";
import { getProjectReport } from "../controllers/reportController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.use(protect);

router.get("/project/:projectId", getProjectReport);

export default router;
