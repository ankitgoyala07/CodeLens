import { AppError } from "../utils/AppError.js";
import { validateChallenge } from "../utils/validator.js";
import * as Challenge from "../models/challengeModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid challenge id", 400);
  }
  return id;
}

export async function getChallenges(req, res) {
  const { difficulty, search } = req.query;
  const challenges = await Challenge.findAll({ difficulty, search });
  res.json(challenges);
}

export async function getChallengeById(req, res) {
  const challenge = await Challenge.findById(parseId(req.params.id));
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  res.json(challenge);
}

export async function createChallenge(req, res) {
  const error = validateChallenge(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const challenge = await Challenge.create({
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    difficulty: req.body.difficulty.trim(),
    category: req.body.category.trim(),
    points: Number(req.body.points),
  });
  res.status(201).json(challenge);
}

export async function updateChallenge(req, res) {
  const id = parseId(req.params.id);
  const error = validateChallenge(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const challenge = await Challenge.update(id, {
    title: req.body.title.trim(),
    description: req.body.description.trim(),
    difficulty: req.body.difficulty.trim(),
    category: req.body.category.trim(),
    points: Number(req.body.points),
  });
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  res.json(challenge);
}

export async function deleteChallenge(req, res) {
  const challenge = await Challenge.remove(parseId(req.params.id));
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  res.json({ message: "Challenge deleted", challenge });
}
