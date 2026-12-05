const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  return null;
}
