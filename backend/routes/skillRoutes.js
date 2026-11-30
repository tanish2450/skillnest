/* =========================================================
   routes/skillRoutes.js  –  /api/skills/...
   ========================================================= */

const express = require("express");
const { getSkills, createSkill, updateSkill, deleteSkill } = require("../controllers/skillController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, required, isString, maxLength } = require("../middleware/validate");

const router = express.Router();

const skillRules = validate({
  name: [required("Skill name"), isString("Skill name"), maxLength("Skill name", 50)],
  category: [isString("Category"), maxLength("Category", 50)],
  description: [isString("Description"), maxLength("Description", 300)]
});

router.get("/", protect, getSkills);
router.post("/", protect, adminOnly, skillRules, createSkill);
router.put("/:id", protect, adminOnly, skillRules, updateSkill);
router.delete("/:id", protect, adminOnly, deleteSkill);

module.exports = router;
