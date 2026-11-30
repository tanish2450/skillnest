/* =========================================================
   routes/authRoutes.js  –  /api/auth/...
   ========================================================= */

const express = require("express");
const { register, login, getProfile, updateProfile } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { loginLimiter, registerLimiter } = require("../middleware/rateLimit");
const { validate, required, isString, minLength, maxLength, isEmail, isInt, custom } = require("../middleware/validate");

const router = express.Router();

router.post("/register", registerLimiter,
  validate({
    name: [required("Name"), isString("Name"), minLength("Name", 2), maxLength("Name", 60)],
    email: [required("Email"), isEmail(), maxLength("Email", 100)],
    password: [required("Password"), isString("Password"), minLength("Password", 6), maxLength("Password", 100)],
    department: [isString("Department"), maxLength("Department", 100)],
    semester: [isInt("Semester", { min: 1, max: 8 })]
  }),
  register);

router.post("/login", loginLimiter,
  validate({
    email: [required("Email"), isEmail()],
    password: [required("Password"), isString("Password")]
  }),
  login);

router.get("/profile", protect, getProfile);

router.put("/profile", protect,
  validate({
    name: [required("Name"), isString("Name"), minLength("Name", 2), maxLength("Name", 60)],
    department: [isString("Department"), maxLength("Department", 100)],
    semester: [isInt("Semester", { min: 1, max: 8 })],
    newPassword: [isString("New password"), minLength("New password", 6), maxLength("New password", 100)],
    // the current password is only needed when changing the password
    currentPassword: [custom((value, data) => !data.newPassword || !!value, "Enter your current password to set a new one.")]
  }),
  updateProfile);

module.exports = router;
