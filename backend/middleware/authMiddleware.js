/* =========================================================
   middleware/authMiddleware.js – who is allowed to call a route
   ---------------------------------------------------------
   protect    -> the user must be logged in (valid JWT)
                 sets req.user to the logged-in user
   adminOnly  -> the user must have role "admin" (use after protect)

   Answers:
     401 Unauthorized – no token, bad token, expired token
     403 Forbidden    – logged in, but not allowed (not an admin)
   ========================================================= */

const { verifyToken } = require("../utils/token");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");

async function protect(req, res, next) {
  // 1. Read "Authorization: Bearer <token>"
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Please log in to continue.");
  }

  // 2. Check the signature and expiry date
  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    const expired = err.name === "TokenExpiredError";
    throw new ApiError(401, expired ? "Your session has expired. Please log in again." : "Please log in to continue.");
  }

  // 3. The account must still exist (it may have been deleted by an admin)
  const user = await User.findById(payload.id).select("+tokenVersion");
  if (!user) throw new ApiError(401, "This account no longer exists.");

  // 4. Tokens issued before a password change stop working
  if ((payload.v || 0) !== (user.tokenVersion || 0)) {
    throw new ApiError(401, "Your password was changed. Please log in again.");
  }

  req.user = user;
  next();
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    throw new ApiError(403, "Admin access only.");
  }
  next();
}

module.exports = { protect, adminOnly };
