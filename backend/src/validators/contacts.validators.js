const Joi = require("joi");

const uuidParamSchema = Joi.object({
  id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
});

const createContactSchema = Joi.object({
  first_name: Joi.string().min(1).max(120).required(),
  last_name: Joi.string().min(1).max(120).required(),
  email: Joi.string().email().max(255).allow("", null).optional(),
  phone: Joi.string().max(60).allow("", null).optional(),
  company_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
});

const updateContactSchema = Joi.object({
  first_name: Joi.string().min(1).max(120).optional(),
  last_name: Joi.string().min(1).max(120).optional(),
  email: Joi.string().email().max(255).allow("", null).optional(),
  phone: Joi.string().max(60).allow("", null).optional(),
  company_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).optional(),
}).min(1);

const listContactsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
  company_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).allow("", null).optional(),
  search: Joi.string().max(255).allow("", null).optional(),
});

module.exports = {
  uuidParamSchema,
  createContactSchema,
  updateContactSchema,
  listContactsSchema,
};

