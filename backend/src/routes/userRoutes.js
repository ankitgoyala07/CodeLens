import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import {
  changePassword,
  changeUserRole,
  deleteProfilePicture,
  getProfile,
  getUsers,
  updateProfile,
  uploadProfilePicture,
} from "../controllers/userController.js";
import { authorize } from "../middleware/authMiddleware.js";
import { AppError } from "../utils/AppError.js";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const uploadDir = path.resolve("uploads/profiles");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : ".png";
    cb(null, `user-${req.userId}-${crypto.randomUUID()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (
      !ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase()) ||
      !ALLOWED_EXTENSIONS.has(ext)
    ) {
      return cb(
        new AppError("Only JPG, JPEG, PNG, and WEBP images are allowed", 400),
      );
    }
    cb(null, true);
  },
});

const router = Router();

// Logged-in user profile routes (protected by `protect` in server.js)
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.post("/profile-picture", upload.single("picture"), uploadProfilePicture);
router.delete("/profile-picture", deleteProfilePicture);
router.put("/change-password", changePassword);

// Admin-only user management routes
router.get("/", authorize("admin"), getUsers);
router.patch("/:id/role", authorize("admin"), changeUserRole);

export default router;
