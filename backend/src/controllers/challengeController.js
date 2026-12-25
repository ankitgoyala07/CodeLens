import { AppError } from "../utils/AppError.js";
import { validateChallenge } from "../utils/validator.js";
import { removeUpload, uploadPath } from "../utils/files.js";
import * as Challenge from "../models/challengeModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid challenge id", 400);
  }
  return id;
}

function publicChallenge(challenge) {
  const { guide_path: guidePath, ...rest } = challenge;
  return { ...rest, has_guide: Boolean(guidePath) };
}

export async function getChallenges(req, res) {
  const { difficulty, search } = req.query;
  const challenges = await Challenge.findAll({ difficulty, search });
  res.json(challenges.map(publicChallenge));
}

export async function getChallengeById(req, res) {
  const challenge = await Challenge.findById(parseId(req.params.id));
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  res.json(publicChallenge(challenge));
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
  res.status(201).json(publicChallenge(challenge));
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
  res.json(publicChallenge(challenge));
}

export async function deleteChallenge(req, res) {
  const challenge = await Challenge.remove(parseId(req.params.id));
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  await removeUpload(challenge.guide_path);
  res.json({ message: "Challenge deleted", challenge: publicChallenge(challenge) });
}

export async function uploadChallengeGuide(req, res) {
  if (!req.file) {
    throw new AppError("Choose a PDF guide to upload", 400);
  }

  const newPath = `guides/${req.file.filename}`;
  try {
    const id = parseId(req.params.id);
    const existing = await Challenge.findById(id);
    if (!existing) {
      throw new AppError("Challenge not found", 404);
    }

    const updated = await Challenge.setGuidePath(id, newPath);
    await removeUpload(existing.guide_path);
    res.json({
      message: "Challenge guide uploaded",
      challenge: publicChallenge(updated),
    });
  } catch (err) {
    await removeUpload(newPath);
    throw err;
  }
}

export async function deleteChallengeGuide(req, res) {
  const id = parseId(req.params.id);
  const existing = await Challenge.findById(id);
  if (!existing) {
    throw new AppError("Challenge not found", 404);
  }

  const updated = await Challenge.setGuidePath(id, null);
  await removeUpload(existing.guide_path);
  res.json({
    message: "Challenge guide removed",
    challenge: publicChallenge(updated),
  });
}

export async function downloadChallengeGuide(req, res, next) {
  const id = parseId(req.params.id);
  const challenge = await Challenge.findById(id);
  if (!challenge) {
    throw new AppError("Challenge not found", 404);
  }
  if (!challenge.guide_path) {
    throw new AppError("This challenge has no PDF guide", 404);
  }

  const safeName = challenge.title.replace(/[^a-z0-9_-]+/gi, "_");
  res.sendFile(
    uploadPath(challenge.guide_path),
    {
      headers: {
        "Content-Disposition": `inline; filename="${safeName}.pdf"`,
      },
    },
    (err) => {
      if (err && !res.headersSent) {
        next(new AppError("Guide file not found", 404));
      }
    },
  );
}
