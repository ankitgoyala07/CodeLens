import path from "node:path";
import { AppError } from "../utils/AppError.js";
import { validateProject } from "../utils/validator.js";
import { removeUpload, uploadPath } from "../utils/files.js";
import * as Project from "../models/projectModel.js";

function parseId(value, label = "project") {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(`Invalid ${label} id`, 400);
  }
  return id;
}

async function getOwnedProjectOrThrow(projectId, user) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError("Project not found", 404);
  }
  if (project.user_id !== user.user_id && user.role !== "admin") {
    throw new AppError("You do not have permission to access this project", 403);
  }
  return project;
}

export async function getProjects(req, res) {
  const { search, starred } = req.query;
  const projects = await Project.findAllByUser(req.userId, { search, starred });
  res.json(projects);
}

export async function getProjectById(req, res) {
  const project = await getOwnedProjectOrThrow(
    parseId(req.params.id),
    req.user,
  );
  const files = await Project.listFiles(project.project_id);
  res.json({ ...project, files });
}

export async function createProject(req, res) {
  const error = validateProject(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const project = await Project.create({
    userId: req.userId,
    projectName: req.body.project_name.trim(),
    description: (req.body.description ?? "").trim(),
    htmlCode:
      typeof req.body.html_code === "string"
        ? req.body.html_code
        : "<h1>Hello CodeLens</h1>",
    cssCode:
      typeof req.body.css_code === "string"
        ? req.body.css_code
        : "body { font-family: sans-serif; padding: 1rem; }",
    jsCode:
      typeof req.body.js_code === "string"
        ? req.body.js_code
        : 'console.log("CodeLens ready");',
  });
  res.status(201).json(project);
}

export async function updateProject(req, res) {
  const existing = await getOwnedProjectOrThrow(
    parseId(req.params.id),
    req.user,
  );
  const error = validateProject({
    project_name: req.body?.project_name ?? existing.project_name,
    description: req.body?.description ?? existing.description,
  });
  if (error) {
    throw new AppError(error, 400);
  }

  const updated = await Project.update(existing.project_id, {
    projectName: (req.body?.project_name ?? existing.project_name).trim(),
    description: (req.body?.description ?? existing.description).trim(),
    htmlCode:
      typeof req.body?.html_code === "string"
        ? req.body.html_code
        : existing.html_code,
    cssCode:
      typeof req.body?.css_code === "string"
        ? req.body.css_code
        : existing.css_code,
    jsCode:
      typeof req.body?.js_code === "string"
        ? req.body.js_code
        : existing.js_code,
    isStarred:
      typeof req.body?.is_starred === "boolean"
        ? req.body.is_starred
        : existing.is_starred,
  });
  res.json(updated);
}

export async function deleteProject(req, res) {
  const existing = await getOwnedProjectOrThrow(
    parseId(req.params.id),
    req.user,
  );
  const { project, files } = await Project.remove(existing.project_id);
  for (const file of files) {
    await removeUpload(file.file_path);
  }
  res.json({ message: "Project deleted", project });
}

export async function listProjectFiles(req, res) {
  const project = await getOwnedProjectOrThrow(
    parseId(req.params.id),
    req.user,
  );
  const files = await Project.listFiles(project.project_id);
  res.json(files);
}

export async function uploadProjectFile(req, res) {
  const relativePath = req.file
    ? `project-files/${req.file.filename}`
    : null;

  try {
    const project = await getOwnedProjectOrThrow(
      parseId(req.params.id),
      req.user,
    );
    if (!req.file) {
      throw new AppError(
        "Please choose a JPG, PNG, WEBP, or PDF file to upload",
        400,
      );
    }

    const uploaded = await Project.addFile({
      userId: req.userId,
      projectId: project.project_id,
      fileName: path.basename(req.file.originalname),
      filePath: relativePath,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
    });
    res.status(201).json({ message: "File uploaded", file: uploaded });
  } catch (err) {
    if (relativePath) {
      await removeUpload(relativePath);
    }
    throw err;
  }
}

export async function downloadProjectFile(req, res, next) {
  const project = await getOwnedProjectOrThrow(
    parseId(req.params.id),
    req.user,
  );
  const fileId = parseId(req.params.fileId, "file");
  const file = await Project.findFileById(fileId, project.project_id);
  if (!file) {
    throw new AppError("File not found", 404);
  }

  res.sendFile(
    uploadPath(file.file_path),
    {
      headers: {
        "Content-Disposition": `inline; filename="${file.file_name.replace(/["\r\n]/g, "")}"`,
      },
    },
    (err) => {
      if (err && !res.headersSent) {
        next(new AppError("File not found on disk", 404));
      }
    },
  );
}

export async function deleteProjectFile(req, res) {
  const project = await getOwnedProjectOrThrow(
    parseId(req.params.id),
    req.user,
  );
  const fileId = parseId(req.params.fileId, "file");
  const deleted = await Project.removeFile(fileId, project.project_id);
  if (!deleted) {
    throw new AppError("File not found", 404);
  }
  await removeUpload(deleted.file_path);
  res.json({ message: "File deleted", file: deleted });
}
