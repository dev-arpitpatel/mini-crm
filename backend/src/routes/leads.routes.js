const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { LeadsController } = require("../controllers/leads.controller");
const {
  uuidParamSchema,
  createLeadSchema,
  updateLeadSchema,
  listLeadsSchema,
  convertLeadSchema,
} = require("../validators/leads.validators");

const router = express.Router();

router.post("/", authRequired, validate({ body: createLeadSchema }), LeadsController.create);
router.get("/", authRequired, validate({ query: listLeadsSchema }), LeadsController.list);
router.get("/:id", authRequired, validate({ params: uuidParamSchema }), LeadsController.getById);
router.put("/:id", authRequired, validate({ params: uuidParamSchema, body: updateLeadSchema }), LeadsController.update);
router.delete("/:id", authRequired, validate({ params: uuidParamSchema }), LeadsController.remove);
router.post(
  "/:id/convert",
  authRequired,
  validate({ params: uuidParamSchema, body: convertLeadSchema }),
  LeadsController.convert
);

module.exports = router;

