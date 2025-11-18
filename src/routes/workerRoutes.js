import express from "express";
import { addAsWorker, getWorkerInfo } from "../controllers/workerController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Add or update worker info
router.post("/add-worker", protect, addAsWorker);

// Get worker info
router.get("/get-worker-info", protect, getWorkerInfo);

export default router;
