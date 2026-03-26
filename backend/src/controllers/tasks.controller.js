const { tasksService } = require("../services/tasks.service");

async function create(req, res) {
  const data = await tasksService.createTask(req.user, req.body);
  return res.status(201).json({ data });
}

async function list(req, res) {
  const data = await tasksService.listTasks(req.user, req.query);
  return res.json({ data });
}

async function getById(req, res) {
  const data = await tasksService.getTaskById(req.user, req.params.id);
  return res.json({ data });
}

async function update(req, res) {
  const data = await tasksService.updateTask(req.user, req.params.id, req.body);
  return res.json({ data });
}

async function remove(req, res) {
  await tasksService.deleteTask(req.user, req.params.id);
  return res.json({ data: { ok: true } });
}

module.exports = { TasksController: { create, list, getById, update, remove } };

