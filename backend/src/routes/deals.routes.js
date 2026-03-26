const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { DealsController } = require("../controllers/deals.controller");
const {
  uuidParamSchema,
  createDealSchema,
  updateDealSchema,
  listDealsSchema,
  updateStageSchema,
} = require("../validators/deals.validators");

const router = express.Router();

router.post("/", authRequired, validate({ body: createDealSchema }), DealsController.create);
router.get("/", authRequired, validate({ query: listDealsSchema }), DealsController.list);
router.get("/:id", authRequired, validate({ params: uuidParamSchema }), DealsController.getById);
router.put("/:id", authRequired, validate({ params: uuidParamSchema, body: updateDealSchema }), DealsController.update);
router.delete("/:id", authRequired, validate({ params: uuidParamSchema }), DealsController.remove);

router.get("/pipeline", authRequired, DealsController.getPipeline);
router.patch("/:id/stage", authRequired, validate({ params: uuidParamSchema, body: updateStageSchema }), DealsController.patchStage);

module.exports = router;

