const Joi = require("joi");

const uuidParamSchema = Joi.object({
  id: Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] }).required(),
});

const uuidSchema = Joi.string().guid({ version: ["uuidv4", "uuidv1", "uuidv5"] });

const relatedToTypeSchema = Joi.string().valid("lead", "contact", "deal");
const taskStatusSchema = Joi.string().valid("pending", "completed");

const createTaskSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().allow("", null).optional(),
  due_date: Joi.date().allow(null).optional(),
  status: taskStatusSchema.optional(),
  related_to_type: relatedToTypeSchema.required(),
  related_to_id: uuidSchema.required(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(1).max(255).optional(),
  description: Joi.string().allow("", null).optional(),
  due_date: Joi.date().allow(null).optional(),
  status: taskStatusSchema.optional(),
  related_to_type: relatedToTypeSchema.optional(),
  related_to_id: uuidSchema.optional(),
}).min(1);

const listTasksSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(20),
  offset: Joi.number().integer().min(0).default(0),
  status: taskStatusSchema.allow("", null).optional(),
  related_to_type: relatedToTypeSchema.allow("", null).optional(),
  related_to_id: uuidSchema.allow("", null).optional(),
});

module.exports = {
  uuidParamSchema,
  createTaskSchema,
  updateTaskSchema,
  listTasksSchema,
  relatedToTypeSchema,
};

