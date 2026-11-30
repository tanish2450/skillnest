/* =========================================================
   models/LearningGoal.js – a student's learning goals
   ========================================================= */

const mongoose = require("mongoose");
const { GOAL_STATUSES } = require("../utils/constants");

const learningGoalSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: [true, "Goal title is required."], trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    targetDate: { type: Date, default: null },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    status: { type: String, enum: GOAL_STATUSES, default: "in-progress" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LearningGoal", learningGoalSchema);
