/* =========================================================
   controllers/borrowController.js – borrowing and returning
   Implemented in Stage 7.
   Rules: 14-day loan, max 3 books at a time, one copy per title.
   ========================================================= */

const notImplemented = require("../utils/notImplemented");

// @desc    Borrow a book   body: { bookId }
// @route   POST /api/borrow
// @access  Student
const borrowBook = (req, res) => notImplemented(res, 7, "Borrowing a book");

// @desc    Return a borrowed book
// @route   PUT /api/borrow/:id/return
// @access  Student (own record) or Admin (any record)
const returnBook = (req, res) => notImplemented(res, 7, "Returning a book");

// @desc    My current books + borrowing history
// @route   GET /api/borrow/my-books
// @access  Student
const getMyBooks = (req, res) => notImplemented(res, 7, "Listing your books");

// @desc    All borrow records (for the librarian)
// @route   GET /api/borrow
// @access  Admin
const getAllBorrows = (req, res) => notImplemented(res, 7, "Listing all borrow records");

module.exports = { borrowBook, returnBook, getMyBooks, getAllBorrows };
