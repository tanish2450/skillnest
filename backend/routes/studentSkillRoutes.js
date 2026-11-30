/* =========================================================
   routes/studentSkillRoutes.js  –  /api/student-skills/...
   ========================================================= */

const express = require("express");
const { getMySkills, addMySkill, updateMySkill, deleteMySkill } = require("../controllers/studentSkillController");
const { protect } = require("../middleware/authMiddleware");
const { validate, required, isString, maxLength, isIn, isInt } = require("../middleware/validate");
const { PROFICIENCY_LEVELS } = require("../utils/constants");

const router = express.Router();

router.get("/", protect, getMySkills);

router.post("/", protect,
  validate({
    name: [required("Skill name"), isString("Skill name"), maxLength("Skill name", 50)],
    proficiency: [required("Proficiency"), isIn("Proficiency", PROFICIENCY_LEVELS)],
    progress: [required("Progress"), isInt("Progress", { min: 0, max: 100 })]
  }),
  addMySkill);

// On update both fields are optional: send only what changed
router.put("/:id", protect,
  validate({
    proficiency: [isIn("Proficiency", PROFICIENCY_LEVELS)],
    progress: [isInt("Progress", { min: 0, max: 100 })]
  }),
  updateMySkill);

router.delete("/:id", protect, deleteMySkill);

module.exports = router;
