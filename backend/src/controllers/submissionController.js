import { AppError } from "../utils/AppError.js";
import { validateSubmission } from "../utils/validator.js";
import * as Challenge from "../models/challengeModel.js";
import * as Submission from "../models/submissionModel.js";

function parseId(value, label = "submission") {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(`Invalid ${label} id`, 400);
  }
  return id;
}

export async function getSubmissions(req, res) {
  if (req.user.role === "admin" && req.query.scope === "all") {
    res.json(await Submission.findAllWithUsers());
    return;
  }
  res.json(await Submission.findAllByUser(req.userId));
}

export async function createSubmission(req, res) {
  const error = validateSubmission(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const challengeId = parseId(req.body.challenge_id, "challenge");
  const challenge = await Challenge.findById(challengeId);
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }

  const submission = await Submission.create({
    userId: req.userId,
    challengeId,
    submittedCode: req.body.submitted_code,
    status: req.body.status || "passed",
    score: req.body.score !== undefined ? Number(req.body.score) : 100,
  });
  res.status(201).json(submission);
}

export async function updateSubmission(req, res) {
  const id = parseId(req.params.id);
  const existing = await Submission.findById(id);
  if (!existing) {
    throw new AppError("Submission not found", 404);
  }
  if (existing.user_id !== req.userId && req.user.role !== "admin") {
    throw new AppError("You do not have permission to edit this submission", 403);
  }

  const error = validateSubmission({
    submitted_code: req.body?.submitted_code ?? existing.submitted_code,
    status: req.body?.status ?? existing.status,
    score: req.body?.score ?? existing.score,
  });
  if (error) {
    throw new AppError(error, 400);
  }

  const updated = await Submission.update(id, {
    submittedCode: req.body?.submitted_code ?? existing.submitted_code,
    status: req.body?.status ?? existing.status,
    score:
      req.body?.score !== undefined ? Number(req.body.score) : existing.score,
  });
  res.json(updated);
}

export async function deleteSubmission(req, res) {
  const id = parseId(req.params.id);
  const existing = await Submission.findById(id);
  if (!existing) {
    throw new AppError("Submission not found", 404);
  }
  if (existing.user_id !== req.userId && req.user.role !== "admin") {
    throw new AppError("You do not have permission to delete this submission", 403);
  }

  const deleted = await Submission.remove(id);
  res.json({ message: "Submission deleted", submission: deleted });
}
