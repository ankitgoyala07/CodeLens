import { api } from "./client";

const API_URL = import.meta.env.VITE_API_URL || "/api";

export function fetchUserProfile() {
  return api("/users/profile");
}

export function updateUserProfile(fullName) {
  return api("/users/profile", {
    method: "PUT",
    body: { full_name: fullName },
  });
}

export async function uploadUserProfilePicture(file) {
  const formData = new FormData();
  formData.append("picture", file);

  let response;
  try {
    response = await fetch(`${API_URL}/users/profile-picture`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  let data;
  try {
    data = await response.json();
  } catch {
    // Response is not valid JSON
  }

  if (!response.ok) {
    throw new Error(data?.message || "Failed to upload profile picture");
  }

  return data;
}

export function removeUserProfilePicture() {
  return api("/users/profile-picture", { method: "DELETE" });
}

export function changeUserPassword({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  return api("/users/change-password", {
    method: "PUT",
    body: { currentPassword, newPassword, confirmPassword },
  });
}
