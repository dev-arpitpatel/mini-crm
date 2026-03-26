const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { ContactsController } = require("../controllers/contacts.controller");
const {
  uuidParamSchema,
  createContactSchema,
  updateContactSchema,
  listContactsSchema,
} = require("../validators/contacts.validators");

const router = express.Router();

router.post(
  "/",
  authRequired,
  validate({ body: createContactSchema }),
  ContactsController.create
);

router.get("/", authRequired, validate({ query: listContactsSchema }), ContactsController.list);

router.get(
  "/:id",
  authRequired,
  validate({ params: uuidParamSchema }),
  ContactsController.getById
);

router.put(
  "/:id",
  authRequired,
  validate({ params: uuidParamSchema, body: updateContactSchema }),
  ContactsController.update
);

router.delete(
  "/:id",
  authRequired,
  validate({ params: uuidParamSchema }),
  ContactsController.remove
);

module.exports = router;

