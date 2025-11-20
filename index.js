import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./src/config/db.js";
import userRoutes from "./src/routes/userRoutes.js";
import workerRoutes from "./src/routes/workerRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import mapRoutes from "./src/routes/map.js";
import { errorHandler } from "./src/middlewares/errorMiddleware.js";

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: "*" }))
app.use(express.json());

// Routes
app.use("/api/users", userRoutes);
app.use("/api/worker", workerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/map", mapRoutes);

// Root route (optional)
app.get("/", (req, res) => {
  res.send("🚀 API is running...");
});

// Error Handler Middleware
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
