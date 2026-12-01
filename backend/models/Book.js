/* =========================================================
   models/Book.js – library catalogue
   ---------------------------------------------------------
   availableCopies goes down when a book is borrowed and up when
   it is returned (Stage 7). It can never exceed totalCopies.
   ========================================================= */

const mongoose = require("mongoose");
const { ISBN_PATTERN } = require("../utils/constants");

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required."], trim: true, maxlength: 150 },
    author: { type: String, required: [true, "Author is required."], trim: true, maxlength: 100 },
    category: { type: String, required: [true, "Category is required."], trim: true, maxlength: 60 },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    isbn: {
      type: String,
      required: [true, "ISBN is required."],
      unique: true,
      trim: true,
      match: [ISBN_PATTERN, "ISBN must be 10–17 digits or dashes."]
    },
    image: { type: String, trim: true, default: "" }, // empty -> the UI draws a colored cover
    totalCopies: { type: Number, required: true, min: [1, "A book needs at least 1 copy."] },
    availableCopies: { type: Number, required: true, min: [0, "Available copies cannot be negative."] },
    // Free, legal online edition on the same topic, readable in SkillNest while borrowed
    readTitle: { type: String, trim: true, maxlength: 150, default: "" },
    readUrl: {
      type: String,
      trim: true,
      default: "",
      match: [/^(https?:\/\/\S+)?$/i, "Online reading link must start with http:// or https://"]
    }
  },
  { timestamps: true }
);

// Runs before every save(): available copies can't be more than total copies
bookSchema.pre("validate", function () {
  if (this.availableCopies > this.totalCopies) {
    this.invalidate("availableCopies", "Available copies cannot be more than total copies.");
  }
});

// Speeds up the library search (GET /api/books?search=...)
bookSchema.index({ title: "text", author: "text", description: "text" });

module.exports = mongoose.model("Book", bookSchema);
