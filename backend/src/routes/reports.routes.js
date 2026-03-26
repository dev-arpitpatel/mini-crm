const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { ReportsController } = require("../controllers/reports.controller");

const router = express.Router();

router.get("/leads-by-status", authRequired, ReportsController.leadsByStatus);
router.get("/deals-by-stage", authRequired, ReportsController.dealsByStage);
router.get("/revenue-summary", authRequired, ReportsController.revenueSummary);

module.exports = router;

