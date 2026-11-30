/* =========================================================
   controllers/studentSkillController.js – the logged-in student's
   own skills with proficiency + progress. Implemented in Stage 5.
   ========================================================= */

const notImplemented = require("../utils/notImplemented");

// @desc    Get my skills (with skill name + category)
// @route   GET /api/student-skills
// @access  Student
const getMySkills = (req, res) => notImplemented(res, 5, "Listing your skills");

// @desc    Add a skill to my tracker (creates it in the catalogue if new)
// @route   POST /api/student-skills
// @access  Student
const addMySkill = (req, res) => notImplemented(res, 5, "Adding a skill");

// @desc    Update proficiency / progress of one of my skills
// @route   PUT /api/student-skills/:id
// @access  Student (owner only)
const updateMySkill = (req, res) => notImplemented(res, 5, "Updating a skill");

// @desc    Remove a skill from my tracker
// @route   DELETE /api/student-skills/:id
// @access  Student (owner only)
const deleteMySkill = (req, res) => notImplemented(res, 5, "Removing a skill");

module.exports = { getMySkills, addMySkill, updateMySkill, deleteMySkill };
