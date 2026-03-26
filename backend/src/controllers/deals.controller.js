const { dealsService } = require("../services/deals.service");

async function create(req, res) {
  const data = await dealsService.createDeal(req.user, req.body);
  return res.status(201).json({ data });
}

async function list(req, res) {
  const data = await dealsService.listDeals(req.user, req.query);
  return res.json({ data });
}

async function getById(req, res) {
  const data = await dealsService.getDealById(req.user, req.params.id);
  return res.json({ data });
}

async function update(req, res) {
  const data = await dealsService.updateDeal(req.user, req.params.id, req.body);
  return res.json({ data });
}

async function remove(req, res) {
  await dealsService.deleteDeal(req.user, req.params.id);
  return res.json({ data: { ok: true } });
}

async function getPipeline(req, res) {
  const data = await dealsService.pipeline(req.user);
  return res.json({ data });
}

async function patchStage(req, res) {
  const data = await dealsService.updateStage(req.user, req.params.id, req.body);
  return res.json({ data });
}

module.exports = { DealsController: { create, list, getById, update, remove, getPipeline, patchStage } };

