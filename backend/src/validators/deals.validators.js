const Joi = require("joi");

const uuidParamSchema = Joi.object({
  id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
});

const dealStageSchema = Joi.string().valid("new", "contacted", "proposal", "won", "lost");

const createDealSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  value: Joi.number().min(0).required(),
  stage: dealStageSchema.optional(),
  close_date: Joi.date().allow(null).optional(),
  company_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
  contact_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
});

const updateDealSchema = Joi.object({
  title: Joi.string().min(1).max(255).optional(),
  value: Joi.number().min(0).optional(),
  stage: dealStageSchema.optional(),
  close_date: Joi.date().allow(null).optional(),
  company_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).optional(),
  contact_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).optional(),
}).min(1);

const listDealsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
  stage: dealStageSchema.allow("", null).optional(),
  company_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).allow("", null).optional(),
  search: Joi.string().max(255).allow("", null).optional(),
});

const updateStageSchema = Joi.object({
  stage: dealStageSchema.required(),
}).required();

module.exports = {
  uuidParamSchema,
  createDealSchema,
  updateDealSchema,
  listDealsSchema,
  updateStageSchema,
  dealStageSchema,
};

