import pool from "../config/db.js";

export async function createChallengesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS challenges (
      challenge_id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      description TEXT NOT NULL,
      difficulty VARCHAR(20) NOT NULL
        CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
      category VARCHAR(100) NOT NULL,
      points INT NOT NULL DEFAULT 50 CHECK (points > 0),
      guide_path VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE challenges
    ADD COLUMN IF NOT EXISTS guide_path VARCHAR(255) DEFAULT NULL
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS challenges_title_unique
    ON challenges (LOWER(title))
  `);
}

export async function seedChallenges() {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM challenges",
  );
  if (result.rows[0].count > 0) return;

  const starterChallenges = [
    [
      "Responsive Navbar with Mobile Drawer",
      "Build a keyboard-accessible navigation header that collapses into an animated mobile drawer.",
      "Easy",
      "Layouts",
      75,
    ],
    [
      "System Dark Theme Toggle",
      "Persist color scheme preferences with CSS variables and listen dynamically to matchMedia.",
      "Easy",
      "CSS Architecture",
      50,
    ],
    [
      "Kanban Board with Drag & Drop",
      "Implement accessible HTML5 drag-and-drop between backlog, in-progress, and done columns.",
      "Medium",
      "CSS & Layout",
      100,
    ],
    [
      "Markdown Live Previewer",
      "Build a dual-pane markdown live renderer featuring reactive parsing and inline syntax formatting.",
      "Medium",
      "JavaScript",
      150,
    ],
    [
      "Virtual DOM Diffing Engine",
      "Implement a minimal tree reconciliation algorithm that patches real DOM nodes efficiently.",
      "Hard",
      "Algorithms",
      250,
    ],
    [
      "LRU Cache Implementation",
      "Design an O(1) Least Recently Used cache supporting get and put operations with capacity eviction.",
      "Hard",
      "Data Structures",
      200,
    ],
  ];

  for (const row of starterChallenges) {
    await pool.query(
      `INSERT INTO challenges (title, description, difficulty, category, points)
       VALUES ($1, $2, $3, $4, $5)`,
      row,
    );
  }
}

export async function findAll({ difficulty, search } = {}) {
  const conditions = [];
  const values = [];

  if (typeof difficulty === "string" && difficulty.trim()) {
    values.push(difficulty.trim().toLowerCase());
    conditions.push(`LOWER(difficulty) = $${values.length}`);
  }

  if (typeof search === "string" && search.trim()) {
    values.push(`%${search.trim().toLowerCase()}%`);
    conditions.push(
      `(LOWER(title) LIKE $${values.length} OR LOWER(category) LIKE $${values.length})`,
    );
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT * FROM challenges ${where} ORDER BY challenge_id`,
    values,
  );
  return result.rows;
}

export async function findById(challengeId) {
  const result = await pool.query(
    "SELECT * FROM challenges WHERE challenge_id = $1",
    [challengeId],
  );
  return result.rows[0];
}

export async function create({ title, description, difficulty, category, points }) {
  const result = await pool.query(
    `INSERT INTO challenges (title, description, difficulty, category, points)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [title, description, difficulty, category, points],
  );
  return result.rows[0];
}

export async function update(
  challengeId,
  { title, description, difficulty, category, points },
) {
  const result = await pool.query(
    `UPDATE challenges
     SET title = $1, description = $2, difficulty = $3, category = $4, points = $5
     WHERE challenge_id = $6
     RETURNING *`,
    [title, description, difficulty, category, points, challengeId],
  );
  return result.rows[0];
}

export async function remove(challengeId) {
  const result = await pool.query(
    "DELETE FROM challenges WHERE challenge_id = $1 RETURNING *",
    [challengeId],
  );
  return result.rows[0];
}

export async function setGuidePath(challengeId, guidePath) {
  const result = await pool.query(
    "UPDATE challenges SET guide_path = $1 WHERE challenge_id = $2 RETURNING *",
    [guidePath, challengeId],
  );
  return result.rows[0];
}
