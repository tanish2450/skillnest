/* =========================================================
   utils/token.js – create login tokens (JWT)
   ---------------------------------------------------------
   A JWT is a signed string the browser sends back with every
   request ("Authorization: Bearer <token>"). It contains only the
   user's id and tokenVersion (see models/User.js). Nobody can
   change it without knowing JWT_SECRET, so the server can trust it.
   ========================================================= */

const jwt = require("jsonwebtoken");
const config = require("../config/config");

// user must be loaded with .select("+tokenVersion")
function generateToken(user) {
  return jwt.sign({ id: String(user._id), v: user.tokenVersion || 0 }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

// Throws if the token is fake, changed or expired
function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

module.exports = { generateToken, verifyToken };
