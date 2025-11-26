import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  createPost,
  getFeed,
  getReels,
  likePost,
  addComment,
  recordWatch,
} from "../controllers/postController.js";

import multer from "multer";
// import { uploadPostMedia } from "../middlewares/uploadMiddleware.js";
import { upload } from "../config/cloudinary.js";
// const upload = multer({ dest: "uploads/" });

const router = express.Router();
router.post('/create', 
  protect,
  (req, res, next) => {
    console.log('=== BEFORE MULTER ===');
    console.log('Content-Type:', req.headers['content-type']);
    next();
  },
  (req, res, next) => {
    upload.array('media', 10)(req, res, (err) => {
      if (err) {
        console.error('=== MULTER ERROR ===', err);
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      console.log('=== AFTER MULTER ===');
      console.log('Files:', req.files);
      console.log('Body:', req.body);
      next();
    });
  },
  createPost
);

// Get feed (all posts)
router.get("/feed", protect, getFeed);

// Get reels (only video posts)
router.get("/reels", protect, getReels);

// Like / Unlike a post
router.put("/:id/like", protect, likePost);

// Record watch time (reel/video)
router.put("/:id/watch", protect, recordWatch);

// Add comment
router.post("/:id/comment", protect, addComment);

export default router;
