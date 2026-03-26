const express = require("express");

const { authRequired } = require("../middlewares/auth.middleware");
const { validate } = require("../middlewares/validate.middleware");
const { AuthController } = require("../controllers/auth.controller");
const {
  registerSchema,
  loginSchema,
  updateMeSchema,
} = require("../validators/auth.validators");

const router = express.Router();

router.post(
  "/register",
  validate({ body: registerSchema }),
  AuthController.register
);

router.post("/login", validate({ body: loginSchema }), AuthController.login);

router.post("/logout", authRequired, AuthController.logout);

router.get("/me", authRequired, AuthController.me);

router.patch("/me", authRequired, validate({ body: updateMeSchema }), AuthController.updateMe);

module.exports = router;

