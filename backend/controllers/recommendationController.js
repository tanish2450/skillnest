/* =========================================================
   controllers/recommendationController.js – AI recommendations
   and the learning roadmap. Implemented in Stage 9, when
   frontend/js/recommender.js moves to services/.
   ========================================================= */

const notImplemented = require("../utils/notImplemented");

// @desc    Get my latest saved recommendation
// @route   GET /api/recommendations
// @access  Student
const getRecommendations = (req, res) => notImplemented(res, 9, "Viewing recommendations");

// @desc    Generate new recommendations   body: { goalId?, track? }
// @route   POST /api/recommendations/generate
// @access  Student
const generateRecommendations = (req, res) => notImplemented(res, 9, "Generating recommendations");

// @desc    Get my roadmap (track + completed steps)
// @route   GET /api/roadmap
// @access  Student
const getRoadmap = (req, res) => notImplemented(res, 9, "Viewing the roadmap");

// @desc    Switch track or mark a step done   body: { track?, step?, completed? }
// @route   PUT /api/roadmap
// @access  Student
const updateRoadmap = (req, res) => notImplemented(res, 9, "Updating the roadmap");

module.exports = { getRecommendations, generateRecommendations, getRoadmap, updateRoadmap };
