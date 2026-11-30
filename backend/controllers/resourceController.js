/* =========================================================
   controllers/resourceController.js – learning resources
   (links suggested by the recommender). Implemented in Stage 6
   together with the library.
   ========================================================= */

const notImplemented = require("../utils/notImplemented");

// @desc    List learning resources
// @route   GET /api/resources
// @access  Logged-in users
const getResources = (req, res) => notImplemented(res, 6, "Listing resources");

// @desc    Add a resource
// @route   POST /api/resources
// @access  Admin
const createResource = (req, res) => notImplemented(res, 6, "Adding a resource");

// @desc    Edit a resource
// @route   PUT /api/resources/:id
// @access  Admin
const updateResource = (req, res) => notImplemented(res, 6, "Updating a resource");

// @desc    Delete a resource
// @route   DELETE /api/resources/:id
// @access  Admin
const deleteResource = (req, res) => notImplemented(res, 6, "Deleting a resource");

module.exports = { getResources, createResource, updateResource, deleteResource };
