import { Router } from "express";
import {
  changePassword,
  changeUserRole,
  deleteProfilePicture,
  deleteUser,
  getProfile,
  getUsers,
  updateProfile,
  uploadProfilePicture,
} from "../controllers/userController.js";
import { authorize } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

// Logged-in user profile routes (protected by `protect` in server.js)
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.post(
  "/profile-picture",
  uploadAvatar,
  checkFileSignature,
  uploadProfilePicture,
);
router.delete("/profile-picture", deleteProfilePicture);
router.put("/change-password", changePassword);

// Admin-only user management routes
router.get("/", authorize("admin"), getUsers);
router.patch("/:id/role", authorize("admin"), changeUserRole);
router.delete("/:id", authorize("admin"), deleteUser);

export default router;
