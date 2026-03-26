const path = require("path");
const dotenv = require("dotenv");
const Joi = require("joi");

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid("development", "test", "production").default("development"),
  PORT: Joi.number().port().default(4000),

  DATABASE_URL: Joi.string().uri().required(),

  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default("7d"),

  CORS_ORIGIN: Joi.string().allow("", null).default("*"),
}).unknown(true);

const { value, error } = envSchema.validate(process.env, { abortEarly: true });
if (error) {
  // eslint-disable-next-line no-console
  console.error("Environment configuration error:", error.message);
  throw new Error("Invalid environment configuration");
}

module.exports = {
  env: value,
};

