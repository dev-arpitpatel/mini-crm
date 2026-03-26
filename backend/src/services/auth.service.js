const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../db/pool");
const { env } = require("../config/env");
const { AppError } = require("../utils/AppError");

function signToken(user) {
  return jwt.sign(
    { email: user.email, role: user.role },
    env.JWT_SECRET,
    { subject: user.id, expiresIn: env.JWT_EXPIRES_IN }
  );
}

async function register({ name, email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
  if (existing.rows.length) {
    throw new AppError({ statusCode: 409, code: "EMAIL_TAKEN", message: "Email already in use" });
  }

  // First registered user becomes admin by default.
  const userCount = await pool.query("SELECT COUNT(*)::int AS count FROM users");
  const isFirstUser = userCount.rows[0].count === 0;

  const finalRole =
    isFirstUser && (role === undefined || role === "admin") ? "admin" : "user";

  const passwordHash = await bcrypt.hash(password, 10);

  const insert = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name.trim(), normalizedEmail, passwordHash, finalRole]
  );

  const user = insert.rows[0];
  const accessToken = signToken(user);
  return { accessToken, user };
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query(
    "SELECT id, name, email, role, password_hash, created_at, updated_at FROM users WHERE email = $1",
    [normalizedEmail]
  );

  if (!result.rows.length) {
    throw new AppError({ statusCode: 401, code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
  }

  const userRow = result.rows[0];
  const ok = await bcrypt.compare(password, userRow.password_hash);
  if (!ok) {
    throw new AppError({ statusCode: 401, code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
  }

  const user = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    role: userRow.role,
    created_at: userRow.created_at,
    updated_at: userRow.updated_at,
  };
  const accessToken = signToken(user);
  return { accessToken, user };
}

async function getMe(userId) {
  const result = await pool.query(
    "SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1",
    [userId]
  );
  if (!result.rows.length) {
    throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "User not found" });
  }
  return result.rows[0];
}

async function updateMe(userId, { name }) {
  const result = await pool.query(
    `UPDATE users
     SET name = COALESCE($2, name)
     WHERE id = $1
     RETURNING id, name, email, role, created_at, updated_at`,
    [userId, name?.trim()]
  );

  if (!result.rows.length) {
    throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "User not found" });
  }
  return result.rows[0];
}

const authService = {
  register,
  login,
  getMe,
  updateMe,
};

module.exports = { authService };

