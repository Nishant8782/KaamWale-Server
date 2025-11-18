import express from "express";
import { getAllUsers } from "../controllers/adminController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Get all users (Admin only)
router.get("/all-users", getAllUsers);

export default router;
