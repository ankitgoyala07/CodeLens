import pool from "../config/db.js";

export async function createProjectsTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      project_id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      project_name VARCHAR(150) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      html_code TEXT NOT NULL DEFAULT '<h1>Hello CodeLens</h1>',
      css_code TEXT NOT NULL DEFAULT 'body { font-family: sans-serif; padding: 1rem; }',
      js_code TEXT NOT NULL DEFAULT 'console.log("CodeLens ready");',
      is_starred BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS uploaded_files (
      upload_id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      project_id INT NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
      file_name VARCHAR(255) NOT NULL,
      file_path VARCHAR(500) NOT NULL,
      file_type VARCHAR(100) NOT NULL,
      file_size INT NOT NULL,
      uploaded_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findAllByUser(userId, { search, starred } = {}) {
  const conditions = ["user_id = $1"];
  const values = [userId];

  if (starred === "true") {
    conditions.push("is_starred = TRUE");
  }

  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    conditions.push(
      `(LOWER(project_name) LIKE $${values.length} OR LOWER(description) LIKE $${values.length})`,
    );
  }

  const result = await pool.query(
    `SELECT * FROM projects WHERE ${conditions.join(" AND ")} ORDER BY updated_at DESC, project_id DESC`,
    values,
  );
  return result.rows;
}

export async function findById(projectId) {
  const result = await pool.query(
    "SELECT * FROM projects WHERE project_id = $1",
    [projectId],
  );
  return result.rows[0];
}

export async function create({
  userId,
  projectName,
  description,
  htmlCode,
  cssCode,
  jsCode,
}) {
  const result = await pool.query(
    `INSERT INTO projects (user_id, project_name, description, html_code, css_code, js_code)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, projectName, description, htmlCode, cssCode, jsCode],
  );
  return result.rows[0];
}

export async function update(
  projectId,
  { projectName, description, htmlCode, cssCode, jsCode, isStarred },
) {
  const result = await pool.query(
    `UPDATE projects
     SET project_name = $1,
         description = $2,
         html_code = $3,
         css_code = $4,
         js_code = $5,
         is_starred = $6,
         updated_at = NOW()
     WHERE project_id = $7
     RETURNING *`,
    [projectName, description, htmlCode, cssCode, jsCode, isStarred, projectId],
  );
  return result.rows[0];
}

export async function remove(projectId) {
  const filesRes = await pool.query(
    "SELECT file_path FROM uploaded_files WHERE project_id = $1",
    [projectId],
  );
  const result = await pool.query(
    "DELETE FROM projects WHERE project_id = $1 RETURNING *",
    [projectId],
  );
  return {
    project: result.rows[0],
    files: filesRes.rows,
  };
}

export async function listFiles(projectId) {
  const result = await pool.query(
    "SELECT * FROM uploaded_files WHERE project_id = $1 ORDER BY upload_id DESC",
    [projectId],
  );
  return result.rows;
}

export async function addFile({
  userId,
  projectId,
  fileName,
  filePath,
  fileType,
  fileSize,
}) {
  const result = await pool.query(
    `INSERT INTO uploaded_files (user_id, project_id, file_name, file_path, file_type, file_size)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, projectId, fileName, filePath, fileType, fileSize],
  );
  return result.rows[0];
}

export async function findFileById(uploadId, projectId) {
  const result = await pool.query(
    "SELECT * FROM uploaded_files WHERE upload_id = $1 AND project_id = $2",
    [uploadId, projectId],
  );
  return result.rows[0];
}

export async function removeFile(uploadId, projectId) {
  const result = await pool.query(
    "DELETE FROM uploaded_files WHERE upload_id = $1 AND project_id = $2 RETURNING *",
    [uploadId, projectId],
  );
  return result.rows[0];
}
