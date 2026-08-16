import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import dns from "node:dns/promises";

import ConnectDB from "./config/connectDB.js";
import authRoutes from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import interviewRouter from "./routes/interview.route.js";

dotenv.config();

// // Override DNS resolution (if required for MongoDB Atlas locally)
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();
const PORT = process.env.PORT || 6000;

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL,
      "http://localhost:5173",
    ],
    credentials: true,
  }),
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoute);
app.use("/api/interview", interviewRouter);

// Start Server safely AFTER Database Connection
const startServer = async () => {
  try {
    await ConnectDB();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to connect to DB, server not started:", error);
    process.exit(1);
  }
};

startServer();
