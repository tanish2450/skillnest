/* =========================================================
   config/config.js – reads settings from environment variables
   ---------------------------------------------------------
   All secrets (database URL, JWT secret, AI key) come from the
   .env file, never from the code. Other files import settings
   from here instead of reading process.env directly, so every
   setting and its default value is listed in one place.
   ========================================================= */

// Load variables from backend/.env into process.env
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env"), quiet: true });

const env = process.env;

const config = {
  port: Number(env.PORT) || 5000,
  nodeEnv: env.NODE_ENV || "development",

  mongoUri: env.MONGO_URI || "mongodb://127.0.0.1:27017/skillnest",

  jwtSecret: env.JWT_SECRET || "",
  jwtExpiresIn: env.JWT_EXPIRES_IN || "7d",

  // "a,b,c" -> ["a", "b", "c"]
  clientUrls: (env.CLIENT_URLS || "").split(",").map(url => url.trim()).filter(Boolean),

  ai: {
    apiKey: env.AI_API_KEY || "",
    apiUrl: env.AI_API_URL || "",
    model: env.AI_MODEL || ""
  }
};

config.isProduction = config.nodeEnv === "production";
config.onVercel = !!env.VERCEL; // Vercel sets VERCEL=1 on its servers

// ---------- Safety checks ----------
const weakSecret = !config.jwtSecret || config.jwtSecret === "change-this-to-a-long-random-string" || config.jwtSecret.length < 32;
if (weakSecret) {
  if (config.isProduction) {
    // Refuse to start in production with an unsafe secret
    throw new Error("JWT_SECRET is missing or too short. Set a long random value in .env.");
  }
  console.warn("⚠  JWT_SECRET is missing or weak. Set a long random value in backend/.env before Stage 4.");
}

module.exports = config;
