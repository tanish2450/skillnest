/* =========================================================
   controllers/bookController.js – library catalogue
   Implemented in Stage 6.
   ========================================================= */

const notImplemented = require("../utils/notImplemented");

// @desc    List / search books   (?search=node&category=Database)
// @route   GET /api/books
// @access  Logged-in users
const getBooks = (req, res) => notImplemented(res, 6, "Listing books");

// @desc    Get one book
// @route   GET /api/books/:id
// @access  Logged-in users
const getBook = (req, res) => notImplemented(res, 6, "Viewing a book");

// @desc    Add a book
// @route   POST /api/books
// @access  Admin
const createBook = (req, res) => notImplemented(res, 6, "Adding a book");

// @desc    Edit a book (including available copies)
// @route   PUT /api/books/:id
// @access  Admin
const updateBook = (req, res) => notImplemented(res, 6, "Updating a book");

// @desc    Delete a book (blocked while copies are borrowed)
// @route   DELETE /api/books/:id
// @access  Admin
const deleteBook = (req, res) => notImplemented(res, 6, "Deleting a book");

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook };
