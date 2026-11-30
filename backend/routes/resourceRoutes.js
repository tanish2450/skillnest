/* =========================================================
   routes/resourceRoutes.js  –  /api/resources/...
   ========================================================= */

const express = require("express");
const { getResources, createResource, updateResource, deleteResource } = require("../controllers/resourceController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, required, isString, maxLength, isUrl, isIn } = require("../middleware/validate");
const { RESOURCE_TYPES } = require("../utils/constants");

const router = express.Router();

const resourceRules = validate({
  title: [required("Title"), isString("Title"), maxLength("Title", 150)],
  url: [required("URL"), isUrl("URL"), maxLength("URL", 500)],
  skill: [required("Related skill"), isString("Related skill"), maxLength("Related skill", 50)],
  type: [isIn("Type", RESOURCE_TYPES)]
});

router.get("/", protect, getResources);
router.post("/", protect, adminOnly, resourceRules, createResource);
router.put("/:id", protect, adminOnly, resourceRules, updateResource);
router.delete("/:id", protect, adminOnly, deleteResource);

module.exports = router;
