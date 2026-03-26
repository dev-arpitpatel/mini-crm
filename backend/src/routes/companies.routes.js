const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { CompaniesController } = require("../controllers/companies.controller");
const {
  uuidParamSchema,
  createCompanySchema,
  updateCompanySchema,
  listCompaniesSchema,
} = require("../validators/companies.validators");

const router = express.Router();

router.post(
  "/",
  authRequired,
  validate({ body: createCompanySchema }),
  CompaniesController.create
);

router.get("/", authRequired, validate({ query: listCompaniesSchema }), CompaniesController.list);

router.get(
  "/:id",
  authRequired,
  validate({ params: uuidParamSchema }),
  CompaniesController.getById
);

router.put(
  "/:id",
  authRequired,
  validate({ params: uuidParamSchema, body: updateCompanySchema }),
  CompaniesController.update
);

router.delete(
  "/:id",
  authRequired,
  validate({ params: uuidParamSchema }),
  CompaniesController.remove
);

module.exports = router;

