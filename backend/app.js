/* =========================================================
   app.js – builds the Express app (but does not start it)
   ---------------------------------------------------------
   Used in two places:
     server.js     -> local development: app.listen(5000)
     api/index.js  -> Vercel: each request is handed to this app

   Order matters in Express. A request passes through the
   app.use(...) lines from top to bottom:
     1. CORS            – which other websites may call the API
     2. express.json()  – reads JSON request bodies into req.body
     3. /api routes     – logger + database connection + REST endpoints
     4. static files    – serves the frontend (HTML/CSS/JS) locally
     5. notFound        – nothing matched -> 404
     6. errorHandler    – turns every error into a JSON response
   ========================================================= */

const path = require("path");
const express = require("express");
const cors = require("cors");

const config = require("./config/config");
const { connectDB } = require("./config/db");
const logger = require("./middleware/logger");
const apiRoutes = require("./routes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// On Vercel the app sits behind Vercel's proxy. Trust it (one hop), so
// req.ip is the visitor's real IP – the login rate limiter counts by IP.
if (config.onVercel) app.set("trust proxy", 1);

// 1. CORS: only needed when the frontend runs on another port
//    (e.g. Live Server on 5500). When Express serves the frontend
//    itself (step 4), the browser treats it as the same site.
app.use(cors({ origin: config.clientUrls }));

// 2. Parse JSON bodies (limit the size to block huge requests)
app.use(express.json({ limit: "100kb" }));

// 3. API routes, with request logging.
//    ensureDB makes sure MongoDB is connected first. Locally it already is;
//    on Vercel the first request after a cold start opens the connection,
//    and later requests reuse it.
const ensureDB = async (req, res, next) => {
  await connectDB();
  next();
};
app.use("/api", logger, ensureDB, apiRoutes);

// 4. Serve the frontend folder, so http://localhost:5000 opens the app.
//    (On Vercel this line does nothing – vercel.json serves frontend/.)
app.use(express.static(path.join(__dirname, "..", "frontend")));

// 5 + 6. Errors (must be last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
