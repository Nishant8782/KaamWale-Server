import express from "express";
import { forgotPassword, loginUser, registerUser, resetPassword } from "../controllers/userController.js";
// import { upload } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);



export default router;
