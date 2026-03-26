const Joi = require("joi");
const { AppError } = require("../utils/AppError");

function validate({ body, params, query } = {}) {
  const schemas = { body, params, query };

  return (req, _res, next) => {
    for (const [key, schema] of Object.entries(schemas)) {
      if (!schema) continue;
      const toValidate = req[key];
      const { error, value } = schema.validate(toValidate, { abortEarly: false, stripUnknown: true });
      if (error) {
        return next(
          new AppError({
            statusCode: 400,
            code: "VALIDATION_ERROR",
            message: "Invalid request payload",
            details: error.details.map((d) => ({ path: d.path.join("."), message: d.message })),
          })
        );
      }
      req[key] = value;
    }
    // also allow unknown keys for route handlers? set stripUnknown.
    return next();
  };
}

function withJoiSchema(schema) {
  if (!Joi.isSchema(schema)) {
    throw new Error("withJoiSchema expects a Joi schema");
  }
  return validate({ body: schema });
}

module.exports = { validate, withJoiSchema };

