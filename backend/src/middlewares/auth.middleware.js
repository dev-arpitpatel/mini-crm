const jwt = require("jsonwebtoken");
const { AppError } = require("../utils/AppError");
const { env } = require("../config/env");

function authRequired(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new AppError({ statusCode: 401, code: "UNAUTHORIZED", message: "Missing token" }));
  }

  const token = header.slice("Bearer ".length);
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = { id: decoded.sub, role: decoded.role, email: decoded.email };
    return next();
  } catch (_err) {
    return next(new AppError({ statusCode: 401, code: "UNAUTHORIZED", message: "Invalid token" }));
  }
}

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError({ statusCode: 403, code: "FORBIDDEN", message: "Forbidden" }));
    }
    return next();
  };
}

module.exports = { authRequired, requireRole };

