const Joi = require("joi");

const uuidParamSchema = Joi.object({
  id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
});

const createCompanySchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  industry: Joi.string().max(120).allow("", null).optional(),
  website: Joi.string().uri().max(255).allow("", null).optional(),
  phone: Joi.string().max(60).allow("", null).optional(),
  address: Joi.string().allow("", null).optional(),
});

const updateCompanySchema = Joi.object({
  name: Joi.string().min(1).max(255).optional(),
  industry: Joi.string().max(120).allow("", null).optional(),
  website: Joi.string().uri().max(255).allow("", null).optional(),
  phone: Joi.string().max(60).allow("", null).optional(),
  address: Joi.string().allow("", null).optional(),
}).min(1);

const listCompaniesSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
  search: Joi.string().max(255).allow("", null).optional(),
});

module.exports = {
  uuidParamSchema,
  createCompanySchema,
  updateCompanySchema,
  listCompaniesSchema,
};

