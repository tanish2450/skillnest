/* =========================================================
   controllers/goalController.js – learning goals
   Implemented in Stage 8.
   ========================================================= */

const notImplemented = require("../utils/notImplemented");

// @desc    Get my goals (sorted by target date)
// @route   GET /api/goals
// @access  Student
const getGoals = (req, res) => notImplemented(res, 8, "Listing goals");

// @desc    Create a goal
// @route   POST /api/goals
// @access  Student
const createGoal = (req, res) => notImplemented(res, 8, "Creating a goal");

// @desc    Edit a goal, update progress or mark it completed
// @route   PUT /api/goals/:id
// @access  Student (owner only)
const updateGoal = (req, res) => notImplemented(res, 8, "Updating a goal");

// @desc    Delete a goal
// @route   DELETE /api/goals/:id
// @access  Student (owner only)
const deleteGoal = (req, res) => notImplemented(res, 8, "Deleting a goal");

module.exports = { getGoals, createGoal, updateGoal, deleteGoal };
