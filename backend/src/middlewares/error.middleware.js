const { AppError } = require("../utils/AppError");

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const isJoi = err && err.isJoi;
  const statusCode = isJoi ? 400 : err.statusCode || 500;

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
  }

  if (isJoi) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request",
        details: err.details?.map((d) => ({ path: d.path, message: d.message })),
      },
    });
  }

  // eslint-disable-next-line no-console
  console.error(err);
  return res.status(statusCode).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: err.message || "Request failed",
    },
  });
}

module.exports = { errorHandler };

