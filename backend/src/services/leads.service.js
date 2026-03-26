const { pool } = require("../db/pool");
const { AppError } = require("../utils/AppError");

function isAdmin(user) {
  return user.role === "admin";
}

function splitName(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first_name = parts[0] || "Unknown";
  const last_name = parts.slice(1).join(" ") || "Unknown";
  return { first_name, last_name };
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

async function createLead(user, payload) {
  const result = await pool.query(
    `INSERT INTO leads (name, email, phone, source, status, owner_id)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, name, email, phone, source, status, owner_id, created_at, updated_at`,
    [payload.name.trim(), payload.email || null, payload.phone || null, payload.source || null, payload.status || "new", user.id]
  );
  return result.rows[0];
}

async function listLeads(user, { limit, offset, status, search }) {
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
  if (search) {
    where.push(`(name ILIKE $${params.length + 1} OR email ILIKE $${params.length + 1} OR phone ILIKE $${params.length + 1})`);
    params.push(`%${search.trim()}%`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await pool.query(
    `
    SELECT id, name, email, phone, source, status, owner_id, created_at, updated_at
    FROM leads
    ${whereSql}
    ORDER BY updated_at DESC
    LIMIT $${params.length + 1}
    OFFSET $${params.length + 2}
    `,
    [...params, limit, offset]
  );

  const countRes = await pool.query(
    `SELECT COUNT(*)::int AS count FROM leads ${whereSql}`,
    params
  );

  return { items: rows.rows, total: countRes.rows[0].count, limit, offset };
}

async function getLeadById(user, leadId) {
  const where = ["id = $1"];
  const params = [leadId];
  if (!isAdmin(user)) {
    where.push(`owner_id = $2`);
    params.push(user.id);
  }
  const res = await pool.query(
    `SELECT id, name, email, phone, source, status, owner_id, created_at, updated_at
     FROM leads
     WHERE ${where.join(" AND ")}`,
    params
  );
  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Lead not found" });
  return res.rows[0];
}

async function updateLead(user, leadId, payload) {
  const allowed = ["name", "email", "phone", "source", "status"];
  const setClauses = [];
  const params = [];
  let i = 1;

  for (const key of allowed) {
    if (payload[key] !== undefined) {
      setClauses.push(`${key} = $${i + 1}`);
      params.push(payload[key] === "" ? null : payload[key]);
      i += 1;
    }
  }

  if (!setClauses.length) {
    throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "No fields to update" });
  }

  const isAdminUser = isAdmin(user);
  const where = ["id = $1"];
  const paramsFinal = [leadId, ...params];
  let placeholderForOwner;

  if (!isAdminUser) {
    placeholderForOwner = paramsFinal.length + 1;
    where.push(`owner_id = $${placeholderForOwner}`);
    paramsFinal.push(user.id);
  }

  const result = await pool.query(
    `
    UPDATE leads
    SET ${setClauses.join(", ")},
        updated_at = now()
    WHERE ${where.join(" AND ")}
    RETURNING id, name, email, phone, source, status, owner_id, created_at, updated_at
    `,
    paramsFinal
  );

  if (!result.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Lead not found" });
  return result.rows[0];
}

async function deleteLead(user, leadId) {
  const isAdminUser = isAdmin(user);
  const query = isAdminUser
    ? `DELETE FROM leads WHERE id = $1 RETURNING id`
    : `DELETE FROM leads WHERE id = $1 AND owner_id = $2 RETURNING id`;
  const params = isAdminUser ? [leadId] : [leadId, user.id];
  const result = await pool.query(query, params);
  if (!result.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Lead not found" });
  return { ok: true };
}

async function convertLead(user, leadId, { company_id, deal }) {
  await assertCompanyAccessible(user, company_id);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const leadRes = await client.query(
      `SELECT id, name, email, phone, status
       FROM leads
       WHERE id = $1 ${isAdmin(user) ? "" : "AND owner_id = $2"}`,
      isAdmin(user) ? [leadId] : [leadId, user.id]
    );

    if (!leadRes.rows.length) {
      throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Lead not found" });
    }
    const lead = leadRes.rows[0];

    const { first_name, last_name } = splitName(lead.name);

    const contactRes = await client.query(
      `INSERT INTO contacts (first_name, last_name, email, phone, company_id, owner_id)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, first_name, last_name, email, phone, company_id, owner_id, created_at, updated_at`,
      [first_name, last_name, lead.email, lead.phone, company_id, user.id]
    );
    const contact = contactRes.rows[0];

    const dealStage = deal.stage || "new";

    const dealRes = await client.query(
      `INSERT INTO deals (title, value, stage, close_date, company_id, contact_id, owner_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, title, value, stage, close_date, company_id, contact_id, owner_id, created_at, updated_at`,
      [deal.title.trim(), deal.value, dealStage, deal.close_date || null, company_id, contact.id, user.id]
    );
    const newDeal = dealRes.rows[0];

    await client.query(
      `UPDATE leads
       SET status = 'qualified'
       WHERE id = $1 ${isAdmin(user) ? "" : "AND owner_id = $2"}`,
      isAdmin(user) ? [lead.id] : [lead.id, user.id]
    );

    await client.query("COMMIT");
    return { contact, deal: newDeal };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

const leadsService = {
  createLead,
  listLeads,
  getLeadById,
  updateLead,
  deleteLead,
  convertLead,
};

module.exports = { leadsService };

