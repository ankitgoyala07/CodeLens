import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail } from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";

export async function register(req, res) {
  const uploadedPath = req.file ? `profiles/${req.file.filename}` : null;

  try {
    const error = validateRegister(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    if (!req.file) {
      throw new AppError("Profile picture is required for registration", 400);
    }

    const fullName = (
      req.body.full_name ??
      req.body.name ??
      req.body.username
    ).trim();
    const email = req.body.email.trim().toLowerCase();

    const existing = await findByEmail(email);
    if (existing) {
      throw new AppError("Email already registered", 409);
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const profileImage = `/uploads/profiles/${req.file.filename}`;
    const user = await createUser(fullName, email, passwordHash, profileImage);

    res.status(201).json({ message: "Registered successfully", user });
  } catch (err) {
    if (uploadedPath) {
      await removeUpload(uploadedPath);
    }
    throw err;
  }
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.user_id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      profile_image: user.profile_image,
      created_at: user.created_at,
    },
  });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}

export function getMe(req, res) {
  res.json({ user: req.user });
}
