const { pool } = require("../db/pool");
const { AppError } = require("../utils/AppError");

function isAdmin(user) {
  return user.role === "admin";
}

async function assertRelatedAccessible(user, relatedToType, relatedToId) {
  const typeToTable = {
    lead: ["leads", "id"],
    contact: ["contacts", "id"],
    deal: ["deals", "id"],
  };

  const mapping = typeToTable[relatedToType];
  if (!mapping) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Invalid related_to_type" });

  const [table] = mapping;

  if (isAdmin(user)) {
    const res = await pool.query(`SELECT ${table}.id FROM ${table} WHERE id = $1`, [relatedToId]);
    if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: `${relatedToType} not found` });
    return;
  }

  const res = await pool.query(`SELECT ${table}.id FROM ${table} WHERE id = $1 AND owner_id = $2`, [
    relatedToId,
    user.id,
  ]);
  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: `${relatedToType} not found` });
}

async function createTask(user, payload) {
  await assertRelatedAccessible(user, payload.related_to_type, payload.related_to_id);

  const res = await pool.query(
    `INSERT INTO tasks (title, description, due_date, status, related_to_type, related_to_id, owner_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id, title, description, due_date, status, related_to_type, related_to_id, owner_id, created_at, updated_at`,
    [
      payload.title.trim(),
      payload.description || null,
      payload.due_date || null,
      payload.status || "pending",
      payload.related_to_type,
      payload.related_to_id,
      user.id,
    ]
  );
  return res.rows[0];
}

async function listTasks(user, { limit, offset, status, related_to_type, related_to_id }) {
  const where = [];
  const params = [];

  if (!isAdmin(user)) {
    where.push(`owner_id = $${params.length + 1}`);
    params.push(user.id);
  }

  if (status) {
    where.push(`status = $${params.length + 1}`);
    params.push(status);
  }

  if (related_to_type) {
    where.push(`related_to_type = $${params.length + 1}`);
    params.push(related_to_type);
  }

  if (related_to_id) {
    where.push(`related_to_id = $${params.length + 1}`);
    params.push(related_to_id);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await pool.query(
    `
    SELECT id, title, description, due_date, status, related_to_type, related_to_id, owner_id, created_at, updated_at
    FROM tasks
    ${whereSql}
    ORDER BY updated_at DESC
    LIMIT $${params.length + 1}
    OFFSET $${params.length + 2}
    `,
    [...params, limit, offset]
  );

  const countRes = await pool.query(`SELECT COUNT(*)::int AS count FROM tasks ${whereSql}`, params);
  return { items: rows.rows, total: countRes.rows[0].count, limit, offset };
}

async function getTaskById(user, taskId) {
  const where = ["id = $1"];
  const params = [taskId];

  if (!isAdmin(user)) {
    where.push(`owner_id = $2`);
    params.push(user.id);
  }

  const res = await pool.query(
    `SELECT id, title, description, due_date, status, related_to_type, related_to_id, owner_id, created_at, updated_at
     FROM tasks
     WHERE ${where.join(" AND ")}`,
    params
  );

  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Task not found" });
  return res.rows[0];
}

async function updateTask(user, taskId, payload) {
  const existing = await getTaskById(user, taskId);

  const nextRelatedType = payload.related_to_type || existing.related_to_type;
  const nextRelatedId = payload.related_to_id || existing.related_to_id;
  if (nextRelatedType !== existing.related_to_type || nextRelatedId !== existing.related_to_id) {
    await assertRelatedAccessible(user, nextRelatedType, nextRelatedId);
  }

  const allowed = ["title", "description", "due_date", "status", "related_to_type", "related_to_id"];
  const setClauses = [];
  const params = [];
  let idx = 1;

  for (const key of allowed) {
    if (payload[key] !== undefined) {
      setClauses.push(`${key} = $${idx + 1}`);
      params.push(payload[key] === "" ? null : payload[key]);
      idx += 1;
    }
  }

  if (!setClauses.length) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "No fields to update" });

  const where = ["id = $1"];
  const paramsFinal = [taskId, ...params];

  if (!isAdmin(user)) {
    where.push(`owner_id = $${paramsFinal.length + 1}`);
    paramsFinal.push(user.id);
  }

  const result = await pool.query(
    `
    UPDATE tasks
    SET ${setClauses.join(", ")},
        updated_at = now()
    WHERE ${where.join(" AND ")}
    RETURNING id, title, description, due_date, status, related_to_type, related_to_id, owner_id, created_at, updated_at
    `,
    paramsFinal
  );

  if (!result.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Task not found" });
  return result.rows[0];
}

async function deleteTask(user, taskId) {
  const isAdminUser = isAdmin(user);
  const query = isAdminUser
    ? `DELETE FROM tasks WHERE id = $1 RETURNING id`
    : `DELETE FROM tasks WHERE id = $1 AND owner_id = $2 RETURNING id`;
  const params = isAdminUser ? [taskId] : [taskId, user.id];
  const res = await pool.query(query, params);
  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Task not found" });
  return { ok: true };
}

const tasksService = {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask,
};

module.exports = { tasksService };

