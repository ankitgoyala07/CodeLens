import { api } from "./client";

export function getChallenges({ search = "", difficulty = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (difficulty) params.set("difficulty", difficulty);
  const query = params.toString() ? `?${params.toString()}` : "";
  return api(`/challenges${query}`);
}

export function createChallenge(data) {
  return api("/challenges", { method: "POST", body: data });
}

export function updateChallenge(id, data) {
  return api(`/challenges/${id}`, { method: "PUT", body: data });
}

export function deleteChallenge(id) {
  return api(`/challenges/${id}`, { method: "DELETE" });
}

export function uploadChallengeGuide(id, file) {
  const formData = new FormData();
  formData.append("file", file);
  return api(`/challenges/${id}/guide`, { method: "PUT", body: formData });
}

export function deleteChallengeGuide(id) {
  return api(`/challenges/${id}/guide`, { method: "DELETE" });
}
