/* =========================================================
   models/StudentSkill.js – which skills a student has, and how well
   ---------------------------------------------------------
   Links a User to a Skill. Use .populate("skillId") to get the
   skill's name and category in the same query.
   ========================================================= */

const mongoose = require("mongoose");
const { PROFICIENCY_LEVELS } = require("../utils/constants");

const studentSkillSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    skillId: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: [true, "Skill is required."] },
    proficiency: { type: String, enum: PROFICIENCY_LEVELS, default: "Beginner" },
    progress: { type: Number, min: 0, max: 100, default: 0 }
  },
  { timestamps: true }
);

// A student can add each skill only once
studentSkillSchema.index({ studentId: 1, skillId: 1 }, { unique: true });

module.exports = mongoose.model("StudentSkill", studentSkillSchema);
