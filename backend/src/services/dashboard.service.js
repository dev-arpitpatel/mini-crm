const { pool } = require("../db/pool");

function isAdmin(user) {
  return user.role === "admin";
}

async function getSummary(user) {
  const where = isAdmin(user) ? "" : "WHERE owner_id = $1";
  const params = isAdmin(user) ? [] : [user.id];

  const res = await pool.query(
    `
    SELECT
      (SELECT COUNT(*)::int FROM leads ${where}) AS total_leads,
      (SELECT COUNT(*)::int FROM deals ${where}) AS total_deals,
      (SELECT COALESCE(SUM(value), 0) FROM deals ${where} AND stage = 'won') AS revenue_won
    `,
    params.length ? [user.id] : []
  );

  return res.rows[0];
}

async function getRecentActivities(user, limit = 10) {
  const ownerFilter = isAdmin(user) ? "" : "WHERE owner_id = $1";
  const params = isAdmin(user) ? [] : [user.id];

  const res = await pool.query(
    `
    SELECT type, item_id, title, detail, updated_at
    FROM (
      SELECT 'lead' AS type, l.id AS item_id, l.name AS title, l.status::text AS detail, l.updated_at
      FROM leads l
      ${ownerFilter}
      UNION ALL

      SELECT 'deal' AS type, d.id AS item_id, d.title AS title, d.stage::text AS detail, d.updated_at
      FROM deals d
      ${ownerFilter}
      UNION ALL

      SELECT 'contact' AS type, c.id AS item_id, CONCAT(c.first_name, ' ', c.last_name) AS title, c.email::text AS detail, c.updated_at
      FROM contacts c
      ${ownerFilter}
      UNION ALL

      SELECT 'company' AS type, co.id AS item_id, co.name AS title, co.industry::text AS detail, co.updated_at
      FROM companies co
      ${ownerFilter.replace("owner_id", "co.owner_id")}
      UNION ALL

      SELECT 'task' AS type, t.id AS item_id, t.title AS title, t.status::text AS detail, t.updated_at
      FROM tasks t
      ${ownerFilter}
    ) x
    ORDER BY updated_at DESC
    LIMIT $${params.length + 1}
    `,
    [...params, limit]
  );

  return res.rows;
}

const dashboardService = {
  getSummary,
  getRecentActivities,
};

module.exports = { dashboardService };

