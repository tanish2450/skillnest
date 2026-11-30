/* =========================================================
   api/index.js – entry point on Vercel
   ---------------------------------------------------------
   Vercel runs every file in api/ as a serverless function.
   vercel.json sends every /api/... request here, and we hand it
   to the same Express app that runs locally (backend/app.js).
   Not used when you run "npm run dev" on your computer.
   ========================================================= */

module.exports = require("../backend/app");
