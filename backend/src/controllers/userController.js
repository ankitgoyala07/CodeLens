import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import {
  validateChangePassword,
  validateProfileUpdate,
  validateRole,
} from "../utils/validator.js";
import {
  deleteUserById,
  findAllUsers,
  findById,
  findByIdWithPassword,
  updatePasswordHash,
  updateProfileImage,
  updateProfileName,
  updateRole,
} from "../models/userModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user id", 400);
  }
  return id;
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

export async function deleteUser(req, res) {
  const id = parseId(req.params.id);
  if (id === req.userId) {
    throw new AppError("You cannot delete your own account", 400);
  }

  const user = await deleteUserById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  await removeUpload(user.profile_image);
  res.json({ message: "User deleted", user });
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

  const newImage = `/uploads/profiles/${req.file.filename}`;
  try {
    const existingUser = await findById(req.userId);
    if (!existingUser) {
      throw new AppError("User not found", 404);
    }

    const user = await updateProfileImage(req.userId, newImage);
    if (
      existingUser.profile_image &&
      existingUser.profile_image !== newImage
    ) {
      await removeUpload(existingUser.profile_image);
    }

    res.json({ message: "Profile picture uploaded successfully", user });
  } catch (err) {
    await removeUpload(newImage);
    throw err;
  }
}

export async function deleteProfilePicture(req, res) {
  const existingUser = await findById(req.userId);
  if (!existingUser) {
    throw new AppError("User not found", 404);
  }

  if (existingUser.role !== "admin") {
    throw new AppError(
      "Profile picture is mandatory for users. Upload a new picture to replace it.",
      400,
    );
  }

  await removeUpload(existingUser.profile_image);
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
