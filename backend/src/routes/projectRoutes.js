import { Router } from "express";
import {
  createProject,
  deleteProject,
  deleteProjectFile,
  downloadProjectFile,
  getProjectById,
  getProjects,
  listProjectFiles,
  updateProject,
  uploadProjectFile,
} from "../controllers/projectController.js";
import { uploadProjectAsset } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/", getProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

router.get("/:id/files", listProjectFiles);
router.post(
  "/:id/files",
  uploadProjectAsset,
  checkFileSignature,
  uploadProjectFile,
);
router.get("/:id/files/:fileId/download", downloadProjectFile);
router.delete("/:id/files/:fileId", deleteProjectFile);

export default router;
