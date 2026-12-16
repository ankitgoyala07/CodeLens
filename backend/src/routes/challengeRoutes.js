import { Router } from "express";
import {
  getChallenges,
  getChallengeById,
  createChallenge,
  updateChallenge,
  deleteChallenge,
} from "../controllers/challengeController.js";
import { authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getChallenges);
router.get("/:id", getChallengeById);

router.post("/", authorize("admin"), createChallenge);
router.put("/:id", authorize("admin"), updateChallenge);
router.delete("/:id", authorize("admin"), deleteChallenge);

export default router;
