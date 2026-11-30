/* =========================================================
   routes/borrowRoutes.js  –  /api/borrow/...
   ========================================================= */

const express = require("express");
const { borrowBook, returnBook, getMyBooks, getAllBorrows } = require("../controllers/borrowController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, required, isString } = require("../middleware/validate");

const router = express.Router();

// NOTE: "/my-books" is declared before "/:id/..." routes so Express
// doesn't mistake "my-books" for an id.
router.get("/my-books", protect, getMyBooks);
router.get("/", protect, adminOnly, getAllBorrows);
router.post("/", protect, validate({ bookId: [required("Book"), isString("Book")] }), borrowBook);
router.put("/:id/return", protect, returnBook);

module.exports = router;
