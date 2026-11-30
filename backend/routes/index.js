/* =========================================================
   routes/index.js – puts every route file under /api
   ---------------------------------------------------------
   server.js mounts this router at "/api", so
   router.use("/books", ...) here means "/api/books".
   ========================================================= */

const express = require("express");
const { dbStatus } = require("../config/db");

const authRoutes = require("./authRoutes");
const skillRoutes = require("./skillRoutes");
const studentSkillRoutes = require("./studentSkillRoutes");
const bookRoutes = require("./bookRoutes");
const borrowRoutes = require("./borrowRoutes");
const goalRoutes = require("./goalRoutes");
const { recommendationRouter, roadmapRouter } = require("./recommendationRoutes");
const resourceRoutes = require("./resourceRoutes");
const adminRoutes = require("./adminRoutes");

const router = express.Router();

// Quick check that the server is running: GET /api/health
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    stage: 4,
    database: dbStatus(),
    uptimeSeconds: Math.round(process.uptime()),
    time: new Date().toISOString()
  });
});

router.use("/auth", authRoutes);
router.use("/skills", skillRoutes);
router.use("/student-skills", studentSkillRoutes);
router.use("/books", bookRoutes);
router.use("/borrow", borrowRoutes);
router.use("/goals", goalRoutes);
router.use("/recommendations", recommendationRouter);
router.use("/roadmap", roadmapRouter);
router.use("/resources", resourceRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
