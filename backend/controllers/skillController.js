/* =========================================================
   controllers/skillController.js – the master list of skills
   (HTML, CSS, Node.js, ...). Implemented in Stage 5.
   ========================================================= */

const notImplemented = require("../utils/notImplemented");

// @desc    List all skills
// @route   GET /api/skills
// @access  Logged-in users
const getSkills = (req, res) => notImplemented(res, 5, "Listing skills");

// @desc    Add a skill to the catalogue
// @route   POST /api/skills
// @access  Admin
const createSkill = (req, res) => notImplemented(res, 5, "Creating a skill");

// @desc    Edit a skill
// @route   PUT /api/skills/:id
// @access  Admin
const updateSkill = (req, res) => notImplemented(res, 5, "Updating a skill");

// @desc    Delete a skill (also removes it from every student's tracker)
// @route   DELETE /api/skills/:id
// @access  Admin
const deleteSkill = (req, res) => notImplemented(res, 5, "Deleting a skill");

module.exports = { getSkills, createSkill, updateSkill, deleteSkill };
