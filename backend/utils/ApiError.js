/* =========================================================
   utils/ApiError.js – an Error that carries an HTTP status code
   ---------------------------------------------------------
   Usage inside a controller:
     throw new ApiError(404, "Book not found");
   The error middleware turns it into:
     404  { "message": "Book not found" }
   ========================================================= */

class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details; // optional extra info, e.g. field errors
  }
}

module.exports = ApiError;
