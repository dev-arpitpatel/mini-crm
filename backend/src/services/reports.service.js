const { pool } = require("../db/pool");
const { AppError } = require("../utils/AppError");

function isAdmin(user) {
  return user.role === "admin";
}

async function leadsByStatus(user) {
  const where = isAdmin(user) ? "" : "WHERE owner_id = $1";
  const params = isAdmin(user) ? [] : [user.id];

  const res = await pool.query(
    `
    SELECT status, COUNT(*)::int AS count
    FROM leads
    ${where}
    GROUP BY status
    ORDER BY status ASC
    `,
    params
  );

  // Normalize missing statuses.
  const statuses = ["new", "contacted", "qualified", "lost"];
  const map = Object.fromEntries(statuses.map((s) => [s, 0]));
  for (const row of res.rows) map[row.status] = row.count;
  return map;
}

async function dealsByStage(user) {
  const where = isAdmin(user) ? "" : "WHERE owner_id = $1";
  const params = isAdmin(user) ? [] : [user.id];

  const res = await pool.query(
    `
    SELECT stage, COUNT(*)::int AS count
    FROM deals
    ${where}
    GROUP BY stage
    ORDER BY stage ASC
    `,
    params
  );

  const stages = ["new", "contacted", "proposal", "won", "lost"];
  const map = Object.fromEntries(stages.map((s) => [s, 0]));
  for (const row of res.rows) map[row.stage] = row.count;
  return map;
}

async function revenueSummary(user) {
  const where = isAdmin(user) ? "" : "WHERE owner_id = $1";
  const params = isAdmin(user) ? [] : [user.id];

  const res = await pool.query(
    `
    SELECT
      COALESCE(SUM(CASE WHEN stage = 'won' THEN value ELSE 0 END), 0) AS revenue_won,
      COALESCE(SUM(CASE WHEN stage <> 'lost' THEN value ELSE 0 END), 0) AS pipeline_value,
      COUNT(*)::int AS total_deals
    FROM deals
    ${where}
    `,
    params
  );

  return res.rows[0];
}

const reportsService = {
  leadsByStatus,
  dealsByStage,
  revenueSummary,
};

module.exports = { reportsService };

