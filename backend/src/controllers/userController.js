import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateChangePassword,
  validateProfileUpdate,
  validateRole,
} from "../utils/validator.js";
import {
  findAllUsers,
  findById,
  findByIdWithPassword,
  updatePasswordHash,
  updateProfileImage,
  updateProfileName,
  updateRole,
} from "../models/userModel.js";

const PROFILES_DIR = path.resolve("uploads/profiles");

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  return id;
}

function removeStoredFile(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith("/uploads/profiles/")) return;
  const filename = path.basename(imageUrl);
  const filePath = path.join(PROFILES_DIR, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export async function getUsers(req, res) {
  const users = await findAllUsers();
  res.json(users);
}

export async function changeUserRole(req, res) {
  const id = parseId(req.params.id);
  const error = validateRole(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  if (id === req.userId && req.body.role.trim() !== "admin") {
    throw new AppError("You cannot remove your own admin role", 400);
  }

  const user = await updateRole(id, req.body.role.trim());
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json(user);
}

export async function getProfile(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json({ user });
}

export async function updateProfile(req, res) {
  const error = validateProfileUpdate(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const user = await updateProfileName(req.userId, req.body.full_name.trim());
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json({ message: "Profile updated successfully", user });
}

export async function uploadProfilePicture(req, res) {
  if (!req.file) {
    throw new AppError("Please select an image file (JPG, PNG, or WEBP)", 400);
  }

  const existingUser = await findById(req.userId);
  if (!existingUser) {
    removeStoredFile(`/uploads/profiles/${req.file.filename}`);
    throw new AppError("User not found", 404);
  }

  const imagePath = `/uploads/profiles/${req.file.filename}`;
  const user = await updateProfileImage(req.userId, imagePath);
  if (existingUser.profile_image && existingUser.profile_image !== imagePath) {
    removeStoredFile(existingUser.profile_image);
  }

  res.json({ message: "Profile picture uploaded successfully", user });
}

export async function deleteProfilePicture(req, res) {
  const existingUser = await findById(req.userId);
  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  removeStoredFile(existingUser.profile_image);
  const user = await updateProfileImage(req.userId, null);
  res.json({ message: "Profile picture removed", user });
}

export async function changePassword(req, res) {
  const error = validateChangePassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const existingUser = await findByIdWithPassword(req.userId);
  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  const matches = await bcrypt.compare(
    req.body.currentPassword,
    existingUser.password_hash,
  );
  if (!matches) {
    throw new AppError("Current password is incorrect", 400);
  }

  const nextHash = await bcrypt.hash(req.body.newPassword, 10);
  await updatePasswordHash(req.userId, nextHash);
  res.json({ message: "Password updated successfully" });
}
