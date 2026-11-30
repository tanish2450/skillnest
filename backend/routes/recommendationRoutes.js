/* =========================================================
   routes/recommendationRoutes.js
     /api/recommendations/...   and   /api/roadmap
   ========================================================= */

const express = require("express");
const {
  getRecommendations, generateRecommendations, getRoadmap, updateRoadmap
} = require("../controllers/recommendationController");
const { protect } = require("../middleware/authMiddleware");
const { validate, isString, maxLength, isBoolean } = require("../middleware/validate");

// Two small routers because they are mounted on different paths
const recommendationRouter = express.Router();
const roadmapRouter = express.Router();

recommendationRouter.get("/", protect, getRecommendations);
recommendationRouter.post("/generate", protect,
  validate({
    goalId: [isString("Goal")],
    track: [isString("Track"), maxLength("Track", 60)]
  }),
  generateRecommendations);

roadmapRouter.get("/", protect, getRoadmap);
roadmapRouter.put("/", protect,
  validate({
    track: [isString("Track"), maxLength("Track", 60)],
    step: [isString("Step"), maxLength("Step", 60)],
    completed: [isBoolean("Completed")]
  }),
  updateRoadmap);

module.exports = { recommendationRouter, roadmapRouter };
