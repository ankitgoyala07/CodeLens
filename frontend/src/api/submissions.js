import { api } from "./client";

export function getSubmissions(scope = "") {
  const query = scope ? `?scope=${encodeURIComponent(scope)}` : "";
  return api(`/submissions${query}`);
}

export function createSubmission(data) {
  return api("/submissions", { method: "POST", body: data });
}

export function updateSubmission(id, data) {
  return api(`/submissions/${id}`, { method: "PUT", body: data });
}

export function deleteSubmission(id) {
  return api(`/submissions/${id}`, { method: "DELETE" });
}
