/* =========================================================
   middleware/errorMiddleware.js – one place for all errors
   ---------------------------------------------------------
   Every error response has the same JSON shape:
     { "message": "...", "errors": { field: "..." } }   (errors is optional)
   The frontend shows `message` to the user.
   ========================================================= */

const ApiError = require("../utils/ApiError");
const config = require("../config/config");

// Runs when no route matched the request
function notFound(req, res, next) {
  next(new ApiError(404, `Not found: ${req.method} ${req.originalUrl}`));
}

// Express knows this is an error handler because it has 4 parameters.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || "Something went wrong";

  // Invalid JSON in the request body (thrown by express.json())
  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Request body is not valid JSON.";
  }
  // Request body too large
  if (err.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large.";
  }

  // ---------- MongoDB / Mongoose errors ----------
  let details = err.details;

  // "/api/books/abc" – "abc" is not a valid MongoDB id
  if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path === "_id" ? "id" : err.path}: ${err.value}`;
  }
  // A schema rule failed (required, min, max, enum, match...)
  if (err.name === "ValidationError") {
    status = 400;
    message = "Please check the highlighted fields.";
    details = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
  }
  // A unique index was broken (same email, ISBN, skill name...)
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || "value";
    message = `That ${field} is already in use.`;
    details = { [field]: message };
  }

  // Server-side errors: log the details on the server. Unexpected ones (bugs)
  // get a generic message in production so no internals leak to users;
  // our own ApiErrors (e.g. 503 "database not available") keep their message.
  if (status >= 500) {
    console.error(err);
    if (config.isProduction && !(err instanceof ApiError)) message = "Internal server error";
  }

  const body = { message };
  if (details) body.errors = details;
  res.status(status).json(body);
}

module.exports = { notFound, errorHandler };
