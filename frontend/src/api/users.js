import { api } from "./client";

export function getUsers() {
  return api("/users");
}

export function updateUserRole(id, role) {
  return api(`/users/${id}/role`, { method: "PATCH", body: { role } });
}

export function deleteUserAccount(id) {
  return api(`/users/${id}`, { method: "DELETE" });
}
