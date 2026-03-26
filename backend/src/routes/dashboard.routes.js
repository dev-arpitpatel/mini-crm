const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { DashboardController } = require("../controllers/dashboard.controller");
const { activitiesQuerySchema } = require("../validators/dashboard.validators");

const router = express.Router();

router.get("/summary", authRequired, DashboardController.summary);
router.get(
  "/activities",
  authRequired,
  validate({ query: activitiesQuerySchema }),
  DashboardController.activities
);

module.exports = router;

