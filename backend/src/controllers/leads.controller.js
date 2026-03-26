const { leadsService } = require("../services/leads.service");

async function create(req, res) {
  const data = await leadsService.createLead(req.user, req.body);
  return res.status(201).json({ data });
}

async function list(req, res) {
  const data = await leadsService.listLeads(req.user, req.query);
  return res.json({ data });
}

async function getById(req, res) {
  const data = await leadsService.getLeadById(req.user, req.params.id);
  return res.json({ data });
}

async function update(req, res) {
  const data = await leadsService.updateLead(req.user, req.params.id, req.body);
  return res.json({ data });
}

async function remove(req, res) {
  await leadsService.deleteLead(req.user, req.params.id);
  return res.json({ data: { ok: true } });
}

async function convert(req, res) {
  const data = await leadsService.convertLead(req.user, req.params.id, req.body);
  return res.json({ data });
}

module.exports = { LeadsController: { create, list, getById, update, remove, convert } };

