import { Router } from "express";
import {
  createSubmission,
  deleteSubmission,
  getSubmissions,
  updateSubmission,
} from "../controllers/submissionController.js";

const router = Router();

router.get("/", getSubmissions);
router.post("/", createSubmission);
router.put("/:id", updateSubmission);
router.delete("/:id", deleteSubmission);

export default router;
