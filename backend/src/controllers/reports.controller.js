const { reportsService } = require("../services/reports.service");

async function leadsByStatus(req, res) {
  const data = await reportsService.leadsByStatus(req.user);
  return res.json({ data });
}

async function dealsByStage(req, res) {
  const data = await reportsService.dealsByStage(req.user);
  return res.json({ data });
}

async function revenueSummary(req, res) {
  const data = await reportsService.revenueSummary(req.user);
  return res.json({ data });
}

module.exports = { ReportsController: { leadsByStatus, dealsByStage, revenueSummary } };

