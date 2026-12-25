import { api } from "./client";

export function getProjects({ search = "", starred = false } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (starred) params.set("starred", "true");
  const query = params.toString() ? `?${params.toString()}` : "";
  return api(`/projects${query}`);
}

export function getProjectById(id) {
  return api(`/projects/${id}`);
}

export function createProject(data) {
  return api("/projects", { method: "POST", body: data });
}

export function updateProject(id, data) {
  return api(`/projects/${id}`, { method: "PUT", body: data });
}

export function deleteProject(id) {
  return api(`/projects/${id}`, { method: "DELETE" });
}

export function listProjectFiles(projectId) {
  return api(`/projects/${projectId}/files`);
}

export function uploadProjectFile(projectId, file) {
  const formData = new FormData();
  formData.append("file", file);
  return api(`/projects/${projectId}/files`, {
    method: "POST",
    body: formData,
  });
}

export function deleteProjectFile(projectId, fileId) {
  return api(`/projects/${projectId}/files/${fileId}`, { method: "DELETE" });
}
