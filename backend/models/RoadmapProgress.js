/* =========================================================
   models/RoadmapProgress.js – each student's chosen roadmap track
   and the steps they have ticked off (one document per student)
   ========================================================= */

const mongoose = require("mongoose");

const roadmapProgressSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    track: { type: String, required: true, trim: true, maxlength: 60 },
    completed: [{ type: String, trim: true, maxlength: 60 }] // names of completed steps
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoadmapProgress", roadmapProgressSchema);
