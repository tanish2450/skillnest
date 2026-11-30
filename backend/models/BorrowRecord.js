/* =========================================================
   models/BorrowRecord.js – one row per book loan
   ---------------------------------------------------------
   status is "borrowed" or "returned". "Overdue" is not stored:
   it is worked out from dueDate (see the isOverdue virtual), so
   it is always correct without a nightly job.
   ========================================================= */

const mongoose = require("mongoose");
const { BORROW_STATUSES } = require("../utils/constants");

const borrowRecordSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    borrowDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date, default: null },
    status: { type: String, enum: BORROW_STATUSES, default: "borrowed" }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true } // include isOverdue in API responses
  }
);

// record.isOverdue -> true when still borrowed after the due date
borrowRecordSchema.virtual("isOverdue").get(function () {
  return this.status === "borrowed" && this.dueDate < new Date();
});

// "My books" and "how many books does this student hold?" queries
borrowRecordSchema.index({ studentId: 1, status: 1 });

module.exports = mongoose.model("BorrowRecord", borrowRecordSchema);
