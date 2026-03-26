const { companiesService } = require("../services/companies.service");

async function create(req, res) {
  const data = await companiesService.createCompany(req.user, req.body);
  return res.status(201).json({ data });
}

async function list(req, res) {
  const data = await companiesService.listCompanies(req.user, req.query);
  return res.json({ data });
}

async function getById(req, res) {
  const data = await companiesService.getCompanyById(req.user, req.params.id);
  return res.json({ data });
}

async function update(req, res) {
  const data = await companiesService.updateCompany(req.user, req.params.id, req.body);
  return res.json({ data });
}

async function remove(req, res) {
  await companiesService.deleteCompany(req.user, req.params.id);
  return res.json({ data: { ok: true } });
}

module.exports = { CompaniesController: { create, list, getById, update, remove } };

