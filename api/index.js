/* =========================================================
   api/index.js – entry point on Vercel
   ---------------------------------------------------------
   Vercel runs every file in api/ as a serverless function.
   vercel.json sends every /api/... request here, and we hand it
   to the same Express app that runs locally (backend/app.js).
   Not used when you run "npm run dev" on your computer.

   If the app can't even start (for example JWT_SECRET is not set
   in Vercel's Environment Variables), we answer with that reason
   as JSON instead of Vercel's generic "FUNCTION_INVOCATION_FAILED"
   page, so the problem is easy to see and fix.
   ========================================================= */

let app;
let startupError;
try {
  app = require("../backend/app");
} catch (err) {
  startupError = err;
  console.error("SkillNest failed to start:", err);
}

module.exports = (req, res) => {
  if (app) return app(req, res);
  res.statusCode = 500;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({
    message: "The server could not start. Check the Environment Variables in Vercel (MONGO_URI, JWT_SECRET, NODE_ENV) and redeploy.",
    reason: startupError && startupError.message
  }));
};
