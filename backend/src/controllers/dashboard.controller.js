const { dashboardService } = require("../services/dashboard.service");

async function summary(req, res) {
  const data = await dashboardService.getSummary(req.user);
  return res.json({ data });
}

async function activities(req, res) {
  const limit = Number(req.query.limit || 10);
  const data = await dashboardService.getRecentActivities(req.user, limit);
  return res.json({ data });
}

module.exports = { DashboardController: { summary, activities } };

