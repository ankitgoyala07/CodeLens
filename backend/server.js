import "dotenv/config";
import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import { protect } from "./src/middleware/authMiddleware.js";
import authRoutes from "./src/routes/authRoutes.js";
import challengeRoutes from "./src/routes/challengeRoutes.js";
import projectRoutes from "./src/routes/projectRoutes.js";
import submissionRoutes from "./src/routes/submissionRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import gitRoutes from "./src/routes/gitRoutes.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use(logger);
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/", (req, res) => {
  res.send("CodeLens backend says hello to you!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "CodeLens",
    version: "v1.0.0",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/challenges", protect, challengeRoutes);
app.use("/api/projects", protect, projectRoutes);
app.use("/api/submissions", protect, submissionRoutes);
app.use("/api/users", protect, userRoutes);
app.use("/api/git", protect, gitRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server started at ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server:", error.message);
    process.exit(1);
  }
}

start();
