const { contactsService } = require("../services/contacts.service");

async function create(req, res) {
  const data = await contactsService.createContact(req.user, req.body);
  return res.status(201).json({ data });
}

async function list(req, res) {
  const data = await contactsService.listContacts(req.user, req.query);
  return res.json({ data });
}

async function getById(req, res) {
  const data = await contactsService.getContactById(req.user, req.params.id);
  return res.json({ data });
}

async function update(req, res) {
  const data = await contactsService.updateContact(req.user, req.params.id, req.body);
  return res.json({ data });
}

async function remove(req, res) {
  await contactsService.deleteContact(req.user, req.params.id);
  return res.json({ data: { ok: true } });
}

module.exports = { ContactsController: { create, list, getById, update, remove } };

