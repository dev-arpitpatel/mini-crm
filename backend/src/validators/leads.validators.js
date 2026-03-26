const Joi = require("joi");

const uuidParamSchema = Joi.object({
  id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
});

const leadStatusSchema = Joi.string().valid("new", "contacted", "qualified", "lost");

const createLeadSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  email: Joi.string().email().max(255).allow("", null).optional(),
  phone: Joi.string().max(60).allow("", null).optional(),
  source: Joi.string().max(120).allow("", null).optional(),
  status: leadStatusSchema.optional(),
});

const updateLeadSchema = Joi.object({
  name: Joi.string().min(1).max(255).optional(),
  email: Joi.string().email().max(255).allow("", null).optional(),
  phone: Joi.string().max(60).allow("", null).optional(),
  source: Joi.string().max(120).allow("", null).optional(),
  status: leadStatusSchema.optional(),
}).min(1);

const listLeadsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
  status: leadStatusSchema.allow("", null).optional(),
  search: Joi.string().max(255).allow("", null).optional(),
});

const convertLeadSchema = Joi.object({
  company_id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
  deal: Joi.object({
    title: Joi.string().min(1).max(255).required(),
    value: Joi.number().min(0).required(),
    stage: Joi.string().valid("new", "contacted", "proposal", "won", "lost").optional(),
    close_date: Joi.date().allow(null).optional(),
  }).required(),
});

module.exports = {
  uuidParamSchema,
  createLeadSchema,
  updateLeadSchema,
  listLeadsSchema,
  convertLeadSchema,
};

