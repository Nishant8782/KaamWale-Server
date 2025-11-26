import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./src/config/db.js";
import userRoutes from "./src/routes/userRoutes.js";
import postRoutes from "./src/routes/postRoutes.js";
import { errorHandler } from "./src/middlewares/errorMiddleware.js";

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: "*" }))
app.use(express.json());

// // app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (req.headers['content-type']?.includes('multipart/form-data')) {
    return next(); // Skip JSON parsing for file uploads
  }
  express.json()(req, res, next);
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);


// Root route (optional)
app.get("/", (req, res) => {
  res.send("🚀 API is running...");
});

// Error Handler Middleware
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
