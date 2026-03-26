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
  const res = await pool.query("SELECT id FROM companies WHERE id = $1 AND owner_id = $2", [companyId, user.id]);
  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Company not found" });
}

async function assertContactAccessible(user, contactId, companyId) {
  if (isAdmin(user)) {
    const res = await pool.query(
      "SELECT id, company_id FROM contacts WHERE id = $1",
      [contactId]
    );
    if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Contact not found" });
    if (companyId && res.rows[0].company_id !== companyId) {
      throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Contact does not belong to the company" });
    }
    return;
  }

  const res = await pool.query(
    "SELECT id, company_id FROM contacts WHERE id = $1 AND owner_id = $2",
    [contactId, user.id]
  );
  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Contact not found" });
  if (companyId && res.rows[0].company_id !== companyId) {
    throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "Contact does not belong to the company" });
  }
}

async function createDeal(user, payload) {
  await assertCompanyAccessible(user, payload.company_id);
  await assertContactAccessible(user, payload.contact_id, payload.company_id);

  const result = await pool.query(
    `INSERT INTO deals (title, value, stage, close_date, company_id, contact_id, owner_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id, title, value, stage, close_date, company_id, contact_id, owner_id, created_at, updated_at`,
    [
      payload.title.trim(),
      payload.value,
      payload.stage || "new",
      payload.close_date || null,
      payload.company_id,
      payload.contact_id,
      user.id,
    ]
  );
  return result.rows[0];
}

async function listDeals(user, { limit, offset, stage, company_id, search }) {
  const where = [];
  const params = [];

  if (!isAdmin(user)) {
    where.push(`d.owner_id = $${params.length + 1}`);
    params.push(user.id);
  }

  if (stage) {
    where.push(`d.stage = $${params.length + 1}`);
    params.push(stage);
  }

  if (company_id) {
    where.push(`d.company_id = $${params.length + 1}`);
    params.push(company_id);
  }

  if (search) {
    where.push(
      `(d.title ILIKE $${params.length + 1} OR c.first_name ILIKE $${params.length + 1} OR c.last_name ILIKE $${params.length + 1})`
    );
    params.push(`%${search.trim()}%`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await pool.query(
    `
    SELECT d.id, d.title, d.value, d.stage, d.close_date,
           d.company_id, comp.name AS company_name,
           d.contact_id,
           CONCAT(c.first_name, ' ', c.last_name) AS contact_name,
           d.owner_id, d.created_at, d.updated_at
    FROM deals d
    JOIN companies comp ON comp.id = d.company_id
    JOIN contacts c ON c.id = d.contact_id
    ${whereSql}
    ORDER BY d.updated_at DESC
    LIMIT $${params.length + 1}
    OFFSET $${params.length + 2}
    `,
    [...params, limit, offset]
  );

  const countRes = await pool.query(
    `
    SELECT COUNT(*)::int AS count
    FROM deals d
    JOIN companies comp ON comp.id = d.company_id
    JOIN contacts c ON c.id = d.contact_id
    ${whereSql}
    `,
    params
  );

  return { items: rows.rows, total: countRes.rows[0].count, limit, offset };
}

async function getDealById(user, dealId) {
  const where = ["d.id = $1"];
  const params = [dealId];
  if (!isAdmin(user)) {
    where.push(`d.owner_id = $2`);
    params.push(user.id);
  }

  const res = await pool.query(
    `
    SELECT d.id, d.title, d.value, d.stage, d.close_date,
           d.company_id, comp.name AS company_name,
           d.contact_id,
           CONCAT(c.first_name, ' ', c.last_name) AS contact_name,
           d.owner_id, d.created_at, d.updated_at
    FROM deals d
    JOIN companies comp ON comp.id = d.company_id
    JOIN contacts c ON c.id = d.contact_id
    WHERE ${where.join(" AND ")}
    `,
    params
  );

  if (!res.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Deal not found" });
  return res.rows[0];
}

async function updateDeal(user, dealId, payload) {
  const existing = await getDealById(user, dealId);
  const next = {
    ...existing,
    ...payload,
    value: payload.value !== undefined ? payload.value : existing.value,
    stage: payload.stage || existing.stage,
    close_date: payload.close_date !== undefined ? (payload.close_date || null) : existing.close_date,
    company_id: payload.company_id !== undefined ? payload.company_id : existing.company_id,
    contact_id: payload.contact_id !== undefined ? payload.contact_id : existing.contact_id,
    title: payload.title !== undefined ? payload.title : existing.title,
  };

  await assertCompanyAccessible(user, next.company_id);
  await assertContactAccessible(user, next.contact_id, next.company_id);

  const allowed = ["title", "value", "stage", "close_date", "company_id", "contact_id"];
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

  if (!setClauses.length) throw new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message: "No fields to update" });

  const where = ["id = $1"];
  if (!isAdmin(user)) {
    where.push(`owner_id = $${params.length + 2}`);
    params.push(user.id);
  }

  const query = `
    UPDATE deals
    SET ${setClauses.join(", ")},
        updated_at = now()
    WHERE ${where.join(" AND ")}
    RETURNING id, title, value, stage, close_date, company_id, contact_id, owner_id, created_at, updated_at
  `;

  // params order: leadId in $1, then fields in $2.., then optional owner_id at end.
  const paramsFinal = [dealId, ...params];
  const result = await pool.query(query, paramsFinal);
  if (!result.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Deal not found" });
  return result.rows[0];
}

async function deleteDeal(user, dealId) {
  const isAdminUser = isAdmin(user);
  const query = isAdminUser
    ? `DELETE FROM deals WHERE id = $1 RETURNING id`
    : `DELETE FROM deals WHERE id = $1 AND owner_id = $2 RETURNING id`;
  const params = isAdminUser ? [dealId] : [dealId, user.id];
  const result = await pool.query(query, params);
  if (!result.rows.length) throw new AppError({ statusCode: 404, code: "NOT_FOUND", message: "Deal not found" });
  return { ok: true };
}

async function pipeline(user) {
  const stages = ["new", "contacted", "proposal", "won", "lost"];
  const where = [];
  const params = [];
  if (!isAdmin(user)) {
    where.push(`d.owner_id = $${params.length + 1}`);
    params.push(user.id);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await pool.query(
    `
    SELECT d.id, d.title, d.value, d.stage, d.close_date,
           d.company_id, comp.name AS company_name,
           d.contact_id,
           CONCAT(c.first_name, ' ', c.last_name) AS contact_name,
           d.created_at, d.updated_at
    FROM deals d
    JOIN companies comp ON comp.id = d.company_id
    JOIN contacts c ON c.id = d.contact_id
    ${whereSql}
    ORDER BY d.updated_at DESC
    `,
    params
  );

  const map = { new: [], contacted: [], proposal: [], won: [], lost: [] };
  for (const row of rows.rows) {
    if (!map[row.stage]) continue;
    map[row.stage].push(row);
  }
  // ensure every stage exists
  for (const stage of stages) {
    if (!map[stage]) map[stage] = [];
  }
  return map;
}

async function updateStage(user, dealId, { stage }) {
  const res = await updateDeal(user, dealId, { stage });
  return res;
}

const dealsService = {
  createDeal,
  listDeals,
  getDealById,
  updateDeal,
  deleteDeal,
  pipeline,
  updateStage,
};

module.exports = { dealsService };

