import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id SERIAL PRIMARY KEY,
      full_name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('admin', 'user')),
      profile_image VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const PUBLIC_COLUMNS =
  "user_id, full_name, email, role, profile_image, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function findById(userId) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE user_id = $1`,
    [userId],
  );
  return result.rows[0];
}

export async function findByIdWithPassword(userId) {
  const result = await pool.query("SELECT * FROM users WHERE user_id = $1", [
    userId,
  ]);
  return result.rows[0];
}

export async function createUser(
  fullName,
  email,
  passwordHash,
  profileImage = null,
) {
  const result = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, profile_image)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, email, passwordHash, profileImage],
  );
  return result.rows[0];
}

export async function upsertAdmin(fullName, email, passwordHash) {
  await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
    [fullName, email, passwordHash],
  );
}

export async function findAllUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY user_id`,
  );
  return result.rows;
}

export async function updateRole(userId, role) {
  const result = await pool.query(
    `UPDATE users SET role = $1 WHERE user_id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [role, userId],
  );
  return result.rows[0];
}

export async function updateProfileName(userId, fullName) {
  const result = await pool.query(
    `UPDATE users SET full_name = $1 WHERE user_id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [fullName, userId],
  );
  return result.rows[0];
}

export async function updateProfileImage(userId, profileImage) {
  const result = await pool.query(
    `UPDATE users SET profile_image = $1 WHERE user_id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [profileImage, userId],
  );
  return result.rows[0];
}

export async function updatePasswordHash(userId, passwordHash) {
  await pool.query(
    "UPDATE users SET password_hash = $1 WHERE user_id = $2",
    [passwordHash, userId],
  );
}

export async function deleteUserById(userId) {
  const result = await pool.query(
    `DELETE FROM users WHERE user_id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [userId],
  );
  return result.rows[0];
}
