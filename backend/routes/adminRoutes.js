/* =========================================================
   routes/adminRoutes.js  –  /api/admin/...
   Every route here is admin-only, so the checks are applied
   once with router.use() instead of on each line.
   ========================================================= */

const express = require("express");
const { getUsers, updateUser, deleteUser, getStats } = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, required, isString, minLength, maxLength, isIn, isInt } = require("../middleware/validate");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(protect, adminOnly);

router.get("/users", getUsers);
router.put("/users/:id",
  validate({
    name: [required("Name"), isString("Name"), minLength("Name", 2), maxLength("Name", 60)],
    department: [isString("Department"), maxLength("Department", 100)],
    semester: [isInt("Semester", { min: 1, max: 8 })],
    role: [required("Role"), isIn("Role", ROLES)]
  }),
  updateUser);
router.delete("/users/:id", deleteUser);
router.get("/stats", getStats);

module.exports = router;
