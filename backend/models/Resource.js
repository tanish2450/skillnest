/* =========================================================
   models/Resource.js – free online learning resources
   ---------------------------------------------------------
   Managed by the admin and suggested by the recommender for the
   skill named in `skill` (e.g. "JavaScript").
   ========================================================= */

const mongoose = require("mongoose");
const { RESOURCE_TYPES } = require("../utils/constants");

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required."], trim: true, maxlength: 150 },
    url: {
      type: String,
      required: [true, "URL is required."],
      trim: true,
      match: [/^https?:\/\/\S+$/i, "URL must start with http:// or https://"]
    },
    skill: { type: String, required: [true, "Skill is required."], trim: true, maxlength: 60 },
    type: { type: String, enum: RESOURCE_TYPES, default: "Documentation" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resource", resourceSchema);
