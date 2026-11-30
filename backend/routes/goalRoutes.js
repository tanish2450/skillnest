/* =========================================================
   routes/goalRoutes.js  –  /api/goals/...
   ========================================================= */

const express = require("express");
const { getGoals, createGoal, updateGoal, deleteGoal } = require("../controllers/goalController");
const { protect } = require("../middleware/authMiddleware");
const { validate, required, isString, minLength, maxLength, isDate, isInt, isIn } = require("../middleware/validate");
const { GOAL_STATUSES } = require("../utils/constants");

const router = express.Router();

router.get("/", protect, getGoals);

router.post("/", protect,
  validate({
    title: [required("Goal title"), isString("Goal title"), minLength("Goal title", 3), maxLength("Goal title", 100)],
    description: [isString("Description"), maxLength("Description", 500)],
    targetDate: [required("Target date"), isDate("Target date")],
    progress: [isInt("Progress", { min: 0, max: 100 })]
  }),
  createGoal);

// On update every field is optional (e.g. send only { status: "completed" })
router.put("/:id", protect,
  validate({
    title: [isString("Goal title"), minLength("Goal title", 3), maxLength("Goal title", 100)],
    description: [isString("Description"), maxLength("Description", 500)],
    targetDate: [isDate("Target date")],
    progress: [isInt("Progress", { min: 0, max: 100 })],
    status: [isIn("Status", GOAL_STATUSES)]
  }),
  updateGoal);

router.delete("/:id", protect, deleteGoal);

module.exports = router;
