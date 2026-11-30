/* =========================================================
   config/db.js – connects to MongoDB (Atlas or local) with Mongoose
   ---------------------------------------------------------
   server.js, the seed script and app.js (on every API request)
   call connectDB(). It connects only once and then reuses the same
   connection, which matters on Vercel, where the app may be
   started many times. If the connection fails we print a hint
   for the most common Atlas mistakes and throw an error.
   ========================================================= */

const mongoose = require("mongoose");
const config = require("./config");
const ApiError = require("../utils/ApiError");

// Only fields listed in a schema can be used in queries
mongoose.set("strictQuery", true);

// "mongodb+srv://user:secret@cluster0.abc.mongodb.net/skillnest"
//   -> "cluster0.abc.mongodb.net/skillnest"   (never print the password)
function safeUri(uri) {
  return uri.replace(/^mongodb(\+srv)?:\/\//, "").replace(/^[^@/]*@/, "").split("?")[0];
}

// Turns a connection error into a hint a student can act on
function hint(err) {
  const msg = String(err && err.message);
  if (/bad auth|authentication failed/i.test(msg))
    return "Wrong database username or password in MONGO_URI. Check Atlas → Database Access. If the password has special characters (@ : / ? #), URL-encode them or choose a simpler password.";
  if (/whitelist|not authorized|IP that isn't|Could not connect to any servers/i.test(msg))
    return "Atlas blocked this computer. In Atlas → Network Access, add your current IP address (or 0.0.0.0/0 for a lab project or Vercel).";
  if (/querySrv|ENOTFOUND|EREFUSED/i.test(msg))
    return "The cluster address in MONGO_URI could not be found. Copy the connection string again from Atlas → Connect → Drivers, and check your internet connection.";
  if (/ECONNREFUSED/.test(msg) && /127\.0\.0\.1|localhost/.test(config.mongoUri))
    return "MONGO_URI still points to a local MongoDB that isn't running. Paste your Atlas connection string into backend/.env (or into Vercel's Environment Variables).";
  return "Check MONGO_URI in backend/.env (or in Vercel's Environment Variables).";
}

let connecting = null; // the connection attempt, shared by every caller

function connectDB() {
  if (!connecting) {
    connecting = mongoose
      .connect(config.mongoUri, {
        serverSelectionTimeoutMS: 10000 // give up after 10 s instead of 30 s
      })
      .then(conn => {
        console.log(`MongoDB connected: ${safeUri(config.mongoUri)} (database "${conn.connection.name}")`);
        return conn;
      })
      .catch(err => {
        connecting = null; // let the next request try again
        console.error(`\n✖ Could not connect to MongoDB at ${safeUri(config.mongoUri)}`);
        console.error(`  ${err.message}`);
        console.error(`  Hint: ${hint(err)}\n`);
        throw new ApiError(503, "The database is not available right now. Please try again in a minute.");
      });
  }
  return connecting;
}

// readyState number -> word, used by GET /api/health
function dbStatus() {
  return ["disconnected", "connected", "connecting", "disconnecting"][mongoose.connection.readyState] || "unknown";
}

module.exports = { connectDB, dbStatus, safeUri };
