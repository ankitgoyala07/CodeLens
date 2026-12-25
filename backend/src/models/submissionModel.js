import pool from "../config/db.js";

export async function createSubmissionsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS submissions (
      submission_id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      challenge_id INT NOT NULL REFERENCES challenges(challenge_id) ON DELETE CASCADE,
      submitted_code TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'passed'
        CHECK (status IN ('passed', 'in_progress')),
      score INT NOT NULL DEFAULT 100 CHECK (score >= 0 AND score <= 100),
      submitted_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findAllByUser(userId) {
  const result = await pool.query(
    `SELECT s.*, c.title AS challenge_title, c.difficulty, c.category, c.points
     FROM submissions s
     JOIN challenges c ON c.challenge_id = s.challenge_id
     WHERE s.user_id = $1
     ORDER BY s.submitted_at DESC, s.submission_id DESC`,
    [userId],
  );
  return result.rows;
}

export async function findAllWithUsers() {
  const result = await pool.query(
    `SELECT s.*, u.full_name, u.email, c.title AS challenge_title, c.difficulty, c.category, c.points
     FROM submissions s
     JOIN users u ON u.user_id = s.user_id
     JOIN challenges c ON c.challenge_id = s.challenge_id
     ORDER BY s.submitted_at DESC, s.submission_id DESC`,
  );
  return result.rows;
}

export async function findById(submissionId) {
  const result = await pool.query(
    "SELECT * FROM submissions WHERE submission_id = $1",
    [submissionId],
  );
  return result.rows[0];
}

export async function create({
  userId,
  challengeId,
  submittedCode,
  status,
  score,
}) {
  const result = await pool.query(
    `INSERT INTO submissions (user_id, challenge_id, submitted_code, status, score)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, challengeId, submittedCode, status, score],
  );
  return result.rows[0];
}

export async function update(submissionId, { submittedCode, status, score }) {
  const result = await pool.query(
    `UPDATE submissions
     SET submitted_code = $1, status = $2, score = $3, submitted_at = NOW()
     WHERE submission_id = $4
     RETURNING *`,
    [submittedCode, status, score, submissionId],
  );
  return result.rows[0];
}

export async function remove(submissionId) {
  const result = await pool.query(
    "DELETE FROM submissions WHERE submission_id = $1 RETURNING *",
    [submissionId],
  );
  return result.rows[0];
}
