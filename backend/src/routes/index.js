const express = require("express");

const authRoutes = require("./auth.routes");
const companiesRoutes = require("./companies.routes");
const contactsRoutes = require("./contacts.routes");
const leadsRoutes = require("./leads.routes");
const dealsRoutes = require("./deals.routes");
const tasksRoutes = require("./tasks.routes");
const reportsRoutes = require("./reports.routes");
const dashboardRoutes = require("./dashboard.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/companies", companiesRoutes);
router.use("/contacts", contactsRoutes);
router.use("/leads", leadsRoutes);
router.use("/deals", dealsRoutes);
router.use("/tasks", tasksRoutes);
router.use("/reports", reportsRoutes);
router.use("/dashboard", dashboardRoutes);

// Health and public routes are handled in app.js

module.exports = router;

