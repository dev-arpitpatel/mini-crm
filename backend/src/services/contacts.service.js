const { pool } = require("../db/pool");
const { AppError } = require("../utils/AppError");

function isAdmin(user) {
  return user.role === "admin";
}

async function assertCompanyAccessible(user, companyId) {
  if (isAdmin(user)) {
    const res = await pool.query("SELECT id FROM companies WHERE id = $1", [companyId]);
    if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Company not found" });
    return;
  }

  const res = await pool.query(
    "SELECT id FROM companies WHERE id = $1 AND owner_id = $2",
    [companyId, user.id]
  );
  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Company not found" });
}

async function createContact(user, payload) {
  await assertCompanyAccessible(user, payload.company_id);

  const result = await pool.query(
    `INSERT INTO contacts (first_name, last_name, email, phone, company_id, owner_id)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, first_name, last_name, email, phone, company_id, owner_id, created_at, updated_at`,
    [
      payload.first_name.trim(),
      payload.last_name.trim(),
      payload.email || null,
      payload.phone || null,
      payload.company_id,
      user.id,
    ]
  );
  return result.rows[0];
}

async function listContacts(user, { limit, offset, company_id, search }) {
  const where = [];
  const params = [];

  if (!isAdmin(user)) {
    where.push(`owner_id = $${params.length + 1}`);
    params.push(user.id);
  }

  if (company_id) {
    where.push(`company_id = $${params.length + 1}`);
    params.push(company_id);
  }

  if (search) {
    where.push(
      `(first_name ILIKE $${params.length + 1} OR last_name ILIKE $${params.length + 1} OR email ILIKE $${params.length + 1})`
    );
    params.push(`%${search.trim()}%`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await pool.query(
    `
    SELECT id, first_name, last_name, email, phone, company_id, owner_id, created_at, updated_at
    FROM contacts
    ${whereSql}
    ORDER BY updated_at DESC
    LIMIT $${params.length + 1}
    OFFSET $${params.length + 2}
    `,
    [...params, limit, offset]
  );

  const countRes = await pool.query(`SELECT COUNT(*)::int AS count FROM contacts ${whereSql}`, params);
  return { items: rows.rows, total: countRes.rows[0].count, limit, offset };
}

async function getContactById(user, contactId) {
  const where = ["id = $1"];
  const params = [contactId];
  if (!isAdmin(user)) {
    where.push(`owner_id = $2`);
    params.push(user.id);
  }

  const res = await pool.query(
    `SELECT id, first_name, last_name, email, phone, company_id, owner_id, created_at, updated_at
     FROM contacts
     WHERE ${where.join(" AND ")}`,
    params
  );

  if (!res.rows.length) {
    throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Contact not found" });
  }
  return res.rows[0];
}

async function updateContact(user, contactId, payload) {
  const isAdminUser = isAdmin(user);

  if (payload.company_id) {
    await assertCompanyAccessible(user, payload.company_id);
  }

  const allowed = ["first_name", "last_name", "email", "phone", "company_id"];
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

  if (!setClauses.length) {
    throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "No fields to update" });
  }

  // We used $2..$N; $1 is contactId.
  const paramsFinal = [contactId, ...params];

  const where = ["id = $1"];
  if (!isAdminUser) {
    where.push(`owner_id = $${paramsFinal.length + 1}`);
    paramsFinal.push(user.id);
  }

  const query = `
    UPDATE contacts
    SET ${setClauses.join(", ")},
        updated_at = now()
    WHERE ${where.join(" AND ")}
    RETURNING id, first_name, last_name, email, phone, company_id, owner_id, created_at, updated_at
  `;

  const result = await pool.query(query, paramsFinal);
  if (!result.rows.length) {
    throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Contact not found" });
  }
  return result.rows[0];
}

async function deleteContact(user, contactId) {
  const isAdminUser = isAdmin(user);
  const query = isAdminUser
    ? `DELETE FROM contacts WHERE id = $1 RETURNING id`
    : `DELETE FROM contacts WHERE id = $1 AND owner_id = $2 RETURNING id`;
  const params = isAdminUser ? [contactId] : [contactId, user.id];
  const result = await pool.query(query, params);
  if (!result.rows.length) {
    throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Contact not found" });
  }
  return { ok: true };
}

const contactsService = {
  createContact,
  listContacts,
  getContactById,
  updateContact,
  deleteContact,
};

module.exports = { contactsService };

