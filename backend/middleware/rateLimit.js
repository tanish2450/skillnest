/* =========================================================
   middleware/rateLimit.js – slows down password guessing
   ---------------------------------------------------------
   Counts requests per IP address. Over the limit -> 429
   "Too many attempts" until the time window has passed.
   ========================================================= */

const rateLimit = require("express-rate-limit");

const tooMany = message => (req, res) => res.status(429).json({ message });

// 10 FAILED logins per 15 minutes (successful logins don't count)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: tooMany("Too many failed login attempts. Please wait 15 minutes and try again.")
});

// 10 new accounts per hour from one address
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: tooMany("Too many accounts created from this network. Please try again later.")
});

module.exports = { loginLimiter, registerLimiter };
