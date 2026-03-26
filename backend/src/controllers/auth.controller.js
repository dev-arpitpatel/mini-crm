const { authService } = require("../services/auth.service");

async function register(req, res) {
  const result = await authService.register(req.body);
  return res.status(201).json({ data: result });
}

async function login(req, res) {
  const result = await authService.login(req.body);
  return res.json({ data: result });
}

async function logout(_req, res) {
  // With stateless JWT we can't invalidate tokens without a blacklist.
  return res.json({ data: { ok: true } });
}

async function me(req, res) {
  const result = await authService.getMe(req.user.id);
  return res.json({ data: result });
}

async function updateMe(req, res) {
  const result = await authService.updateMe(req.user.id, req.body);
  return res.json({ data: result });
}

module.exports = { AuthController: { register, login, logout, me, updateMe } };

