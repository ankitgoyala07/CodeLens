const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({
  name,
  email,
  password,
  confirmPassword,
  acceptTerms,
  picture,
}) {
  const errors = {};
  if (name.trim().length < 2) {
    errors.name = "Full name must be at least 2 characters";
  } else if (name.trim().length > 100) {
    errors.name = "Full name must be at most 100 characters";
  }

  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim()) || email.trim().length > 150) {
    errors.email = "Enter a valid email address";
  }

  if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  if (!picture) {
    errors.picture = "Profile picture is required";
  } else if (!ALLOWED_IMAGE_TYPES.has(picture.type.toLowerCase())) {
    errors.picture = "Only JPG, JPEG, PNG, and WEBP images are allowed";
  } else if (picture.size > 2 * 1024 * 1024) {
    errors.picture = "Profile picture must be 2 MB or smaller";
  }

  if (!acceptTerms) {
    errors.acceptTerms = "You must agree to the Terms & Conditions";
  }

  return errors;
}

export function validateChallenge({
  title,
  description,
  difficulty,
  category,
  points,
}) {
  const errors = {};
  if (!title.trim() || title.trim().length < 2) {
    errors.title = "Title must be at least 2 characters";
  } else if (title.trim().length > 150) {
    errors.title = "Title must be at most 150 characters";
  }

  if (!category.trim() || category.trim().length < 2) {
    errors.category = "Category must be at least 2 characters";
  } else if (category.trim().length > 100) {
    errors.category = "Category must be at most 100 characters";
  }

  if (!["Easy", "Medium", "Hard"].includes(difficulty)) {
    errors.difficulty = "Select Easy, Medium, or Hard";
  }

  const numericPoints = Number(points);
  if (
    !Number.isInteger(numericPoints) ||
    numericPoints < 10 ||
    numericPoints > 1000
  ) {
    errors.points = "Points must be a whole number between 10 and 1000";
  }

  if (!description.trim() || description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters";
  }

  return errors;
}

export function validateProject({ project_name }) {
  const errors = {};
  if (!project_name.trim() || project_name.trim().length < 2) {
    errors.project_name = "Project name must be at least 2 characters";
  } else if (project_name.trim().length > 150) {
    errors.project_name = "Project name must be at most 150 characters";
  }
  return errors;
}
