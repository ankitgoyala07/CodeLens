import { api } from "./client";

export function registerUser({ full_name, email, password, picture }) {
  const formData = new FormData();
  formData.append("full_name", full_name);
  formData.append("email", email);
  formData.append("password", password);
  if (picture) {
    formData.append("picture", picture);
  }
  return api("/auth/register", { method: "POST", body: formData });
}

export function loginUser(credentials) {
  return api("/auth/login", { method: "POST", body: credentials });
}

export function logoutUser() {
  return api("/auth/logout", { method: "POST" });
}

export function getCurrentUser() {
  return api("/auth/me");
}
