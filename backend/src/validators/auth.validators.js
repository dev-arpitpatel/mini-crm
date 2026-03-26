const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  email: Joi.string().email().max(255).required(),
  password: Joi.string().min(8).max(200).required(),
  role: Joi.string().valid("admin", "user").optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().max(255).required(),
  password: Joi.string().min(1).max(200).required(),
});

const updateMeSchema = Joi.object({
  name: Joi.string().min(2).max(120).optional(),
  // allow updating email only if needed later; keep minimal for now
}).min(1);

module.exports = {
  registerSchema,
  loginSchema,
  updateMeSchema,
};

