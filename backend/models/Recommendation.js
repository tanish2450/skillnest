/* =========================================================
   models/Recommendation.js – a saved set of recommendations
   ---------------------------------------------------------
   Same shape as the result of the recommender in
   frontend/js/recommender.js (moves to backend/services/ in Stage 9).
   ========================================================= */

const mongoose = require("mongoose");

const recommendationSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    track: { type: String, required: true, trim: true },          // e.g. "Full-Stack Developer"
    goalTitle: { type: String, default: null },
    summary: { type: String, default: "" },
    recommendedSkills: [
      {
        _id: false,
        name: { type: String, required: true },
        reason: { type: String, default: "" }
      }
    ],
    recommendedBooks: [{ type: mongoose.Schema.Types.ObjectId, ref: "Book" }],
    resources: [{ type: mongoose.Schema.Types.ObjectId, ref: "Resource" }],
    roadmap: [String],                                            // ordered step names
    source: { type: String, enum: ["rule-based", "ai"], default: "rule-based" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Recommendation", recommendationSchema);
