const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_DIFFICULTIES = ["Easy", "Medium", "Hard"];
const ALLOWED_ROLES = ["admin", "user"];

export function validateRegister(body) {
  const { email, password } = body ?? {};
  const fullName = body?.full_name ?? body?.name ?? body?.username;

  if (
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Full name, email and password are required";
  }
  if (fullName.trim().length < 2) {
    return "Full name must be at least 2 characters";
  }
  if (fullName.trim().length > 100) {
    return "Full name must be at most 100 characters";
  }
  if (!EMAIL_REGEX.test(email.trim()) || email.trim().length > 150) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  return null;
}

export function validateChallenge(body) {
  const { title, description, difficulty, category, points } = body ?? {};
  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof difficulty !== "string" ||
    typeof category !== "string"
  ) {
    return "Title, description, difficulty and category are required";
  }
  if (title.trim().length < 2 || title.trim().length > 150) {
    return "Title must be between 2 and 150 characters";
  }
  if (description.trim().length < 10) {
    return "Description must be at least 10 characters";
  }
  if (!ALLOWED_DIFFICULTIES.includes(difficulty.trim())) {
    return "Difficulty must be Easy, Medium, or Hard";
  }
  if (category.trim().length < 2 || category.trim().length > 100) {
    return "Category must be between 2 and 100 characters";
  }
  const numericPoints = Number(points);
  if (!Number.isInteger(numericPoints) || numericPoints < 10 || numericPoints > 1000) {
    return "Points must be a whole number between 10 and 1000";
  }
  return null;
}

export function validateRole(body) {
  const { role } = body ?? {};
  if (typeof role !== "string" || !ALLOWED_ROLES.includes(role.trim())) {
    return "Role must be admin or user";
  }
  return null;
}

export function validateProfileUpdate(body) {
  const fullName = body?.full_name;
  if (typeof fullName !== "string" || !fullName.trim()) {
    return "Username is required";
  }
  if (fullName.trim().length < 2 || fullName.trim().length > 100) {
    return "Username must be between 2 and 100 characters";
  }
  return null;
}

export function validateChangePassword(body) {
  const { currentPassword, newPassword, confirmPassword } = body ?? {};
  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    !currentPassword ||
    !newPassword
  ) {
    return "Current password and new password are required";
  }
  if (newPassword.length < 8) {
    return "New password must be at least 8 characters";
  }
  if (newPassword.length > 72) {
    return "New password must be at most 72 characters";
  }
  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    return "New password and confirmation do not match";
  }
  if (newPassword === currentPassword) {
    return "New password must be different from current password";
  }
  return null;
}

export function validateProject(body) {
  const name = body?.project_name;
  if (typeof name !== "string" || name.trim().length < 2) {
    return "Project name must be at least 2 characters";
  }
  if (name.trim().length > 150) {
    return "Project name must be at most 150 characters";
  }
  if (
    body?.description !== undefined &&
    typeof body.description !== "string"
  ) {
    return "Description must be text";
  }
  return null;
}

export function validateSubmission(body) {
  const { challenge_id: challengeId, submitted_code: submittedCode, status, score } =
    body ?? {};
  if (challengeId !== undefined) {
    const id = Number(challengeId);
    if (!Number.isInteger(id) || id < 1) {
      return "Valid challenge_id is required";
    }
  }
  if (typeof submittedCode !== "string" || !submittedCode.trim()) {
    return "Submitted code cannot be empty";
  }
  if (status !== undefined && !["passed", "in_progress"].includes(status)) {
    return "Status must be passed or in_progress";
  }
  if (score !== undefined) {
    const numScore = Number(score);
    if (!Number.isInteger(numScore) || numScore < 0 || numScore > 100) {
      return "Score must be an integer between 0 and 100";
    }
  }
  return null;
}
