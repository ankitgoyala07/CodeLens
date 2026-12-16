import { AppError } from "../utils/AppError.js";
import { validateRole } from "../utils/validator.js";
import { findAllUsers, updateRole } from "../models/userModel.js";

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
