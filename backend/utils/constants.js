/* =========================================================
   utils/constants.js – fixed lists used by validation (now)
   and by the Mongoose models (Stage 3). Keep them in sync with
   the options shown in the frontend.
   ========================================================= */

module.exports = {
  ROLES: ["student", "admin"],
  PROFICIENCY_LEVELS: ["Beginner", "Intermediate", "Advanced"],
  GOAL_STATUSES: ["in-progress", "completed"],
  BORROW_STATUSES: ["borrowed", "returned"], // "overdue" is calculated from dueDate, not stored
  RESOURCE_TYPES: ["Documentation", "Tutorial", "Course", "Video", "Book", "Interactive"],

  ISBN_PATTERN: /^[0-9-]{10,17}$/,
  BORROW_DAYS: 14,      // loan period
  MAX_BORROWS: 3        // books a student may hold at once
};
