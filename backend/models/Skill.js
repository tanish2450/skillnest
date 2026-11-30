/* =========================================================
   models/Skill.js – master list of skills (managed by the admin)
   ========================================================= */

const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Skill name is required."], unique: true, trim: true, maxlength: 60 },
    category: { type: String, required: [true, "Category is required."], trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 300, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Skill", skillSchema);
