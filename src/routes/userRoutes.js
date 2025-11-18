import express from "express";
import { forgotPassword, loginUser, registerUser, resetPassword, updateUserProfile } from "../controllers/userController.js";
import { upload } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/update-profile",upload.single("ProfielPic"), updateUserProfile);


export default router;
