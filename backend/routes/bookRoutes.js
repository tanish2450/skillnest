/* =========================================================
   routes/bookRoutes.js  –  /api/books/...
   ========================================================= */

const express = require("express");
const { getBooks, getBook, createBook, updateBook, deleteBook } = require("../controllers/bookController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, required, isString, maxLength, isInt, isUrl, matches, custom } = require("../middleware/validate");
const { ISBN_PATTERN } = require("../utils/constants");

const router = express.Router();

// Same rules for adding and editing a book
const bookRules = validate({
  title: [required("Title"), isString("Title"), maxLength("Title", 150)],
  author: [required("Author"), isString("Author"), maxLength("Author", 100)],
  category: [required("Category"), isString("Category"), maxLength("Category", 50)],
  isbn: [required("ISBN"), matches(ISBN_PATTERN, "ISBN must be 10–17 digits or hyphens.")],
  description: [isString("Description"), maxLength("Description", 2000)],
  image: [isUrl("Cover image URL")],
  readUrl: [isUrl("Online reading link"), maxLength("Online reading link", 500)],
  readTitle: [isString("Online edition title"), maxLength("Online edition title", 150)],
  totalCopies: [required("Total copies"), isInt("Total copies", { min: 0, max: 1000 })],
  availableCopies: [
    required("Available copies"),
    isInt("Available copies", { min: 0 }),
    custom((value, data) => Number(value) <= Number(data.totalCopies), "Available copies cannot be more than total copies.")
  ]
});

router.get("/", protect,
  validate({
    search: [isString("Search"), maxLength("Search", 100)],
    category: [isString("Category"), maxLength("Category", 50)]
  }, "query"),
  getBooks);
router.get("/:id", protect, getBook);
router.post("/", protect, adminOnly, bookRules, createBook);
router.put("/:id", protect, adminOnly, bookRules, updateBook);
router.delete("/:id", protect, adminOnly, deleteBook);

module.exports = router;
