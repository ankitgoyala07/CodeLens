import { Router } from "express";
import {
  createChallenge,
  deleteChallenge,
  deleteChallengeGuide,
  downloadChallengeGuide,
  getChallengeById,
  getChallenges,
  updateChallenge,
  uploadChallengeGuide,
} from "../controllers/challengeController.js";
import { authorize } from "../middleware/authMiddleware.js";
import { uploadPdf } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", getChallenges);
router.get("/:id", getChallengeById);
router.get("/:id/guide", downloadChallengeGuide);

router.post("/", authorize("admin"), createChallenge);
router.put("/:id", authorize("admin"), updateChallenge);
router.delete("/:id", authorize("admin"), deleteChallenge);
router.put(
  "/:id/guide",
  authorize("admin"),
  uploadPdf,
  checkFileSignature,
  uploadChallengeGuide,
);
router.delete("/:id/guide", authorize("admin"), deleteChallengeGuide);

export default router;
