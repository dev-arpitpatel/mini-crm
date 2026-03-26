const { pool } = require("../db/pool");
const { AppError } = require("../utils/AppError");

function isAdmin(user) {
  return user.role === "admin";
}

async function createCompany(user, payload) {
  const result = await pool.query(
    `INSERT INTO companies (name, industry, website, phone, address, owner_id)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, name, industry, website, phone, address, owner_id, created_at, updated_at`,
    [
      payload.name.trim(),
      payload.industry || null,
      payload.website || null,
      payload.phone || null,
      payload.address || null,
      user.id,
    ]
  );
  return result.rows[0];
}

async function listCompanies(user, { limit, offset, search }) {
  const where = [];
  const baseParams = [];

  if (!isAdmin(user)) {
    where.push(`owner_id = $${baseParams.length + 1}`);
    baseParams.push(user.id);
  }

  if (search) {
    where.push(`(name ILIKE $${baseParams.length + 1} OR industry ILIKE $${baseParams.length + 1})`);
    baseParams.push(`%${search.trim()}%`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await pool.query(
    `
    SELECT id, name, industry, website, phone, address, owner_id, created_at, updated_at
    FROM companies
    ${whereSql}
    ORDER BY updated_at DESC
    LIMIT $${baseParams.length + 1}
    OFFSET $${baseParams.length + 2}
    `,
    [...baseParams, limit, offset]
  );

  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS count FROM companies ${whereSql}`,
    baseParams
  );

  return { items: rows.rows, total: countRes.rows[0].count, limit, offset };
}

async function getCompanyById(user, companyId) {
  const where = ["id = $1"];
  const params = [companyId];

  if (!isAdmin(user)) {
    where.push(`owner_id = $2`);
    params.push(user.id);
  }

  const rows = await pool.query(
    `
    SELECT id, name, industry, website, phone, address, owner_id, created_at, updated_at
    FROM companies
    WHERE ${where.join(" AND ")}
    `,
    params
  );

  if (!rows.rows.length) {
    throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Company not found" });
  }
  return rows.rows[0];
}

async function updateCompany(user, companyId, payload) {
  const setClauses = [];
  const params = [companyId];
  let i = 2;

  const allowed = ["name", "industry", "website", "phone", "address"];
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      setClauses.push(`${key} = $${i}`);
      params.push(payload[key] === "" ? null : payload[key]);
      i += 1;
    }
  }

  if (!setClauses.length) {
    throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "No fields to update" });
  }

  const isAdmin = user.role === "admin";
  let where = `WHERE id = $1`;
  if (!isAdmin) {
    where += ` AND owner_id = $${i}`;
    params.push(user.id);
    i += 1;
  }

  const query = `
    UPDATE companies
    SET ${setClauses.join(", ")},
        updated_at = now()
    ${where}
    RETURNING id, name, industry, website, phone, address, owner_id, created_at, updated_at
  `;

  const result = await pool.query(query, params);
  if (!result.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Company not found" });
  return result.rows[0];
}

async function deleteCompany(user, companyId) {
  const isAdmin = user.role === "admin";
  const query = isAdmin
    ? `DELETE FROM companies WHERE id = $1 RETURNING id`
    : `DELETE FROM companies WHERE id = $1 AND owner_id = $2 RETURNING id`;
  const params = isAdmin ? [companyId] : [companyId, user.id];
  const result = await pool.query(query, params);
  if (!result.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Company not found" });
  return { ok: true };
}

const companiesService = {
  createCompany,
  listCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
};

module.exports = { companiesService };

