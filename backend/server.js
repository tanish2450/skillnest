/* =========================================================
   server.js – starts the backend on your computer
   ---------------------------------------------------------
   Run:  npm run dev   (restarts automatically when files change)
         npm start     (normal run)

   The app itself is built in app.js. On Vercel this file is not
   used: api/index.js hands requests to app.js instead.
   ========================================================= */

const config = require("./config/config");
const { connectDB } = require("./config/db");
const app = require("./app");

// Connect to MongoDB first, then start listening.
async function start() {
  try {
    await connectDB();
  } catch (err) {
    process.exit(1); // connectDB already printed the reason and a hint
  }

  const server = app.listen(config.port, () => {
    console.log(`SkillNest server running in ${config.nodeEnv} mode`);
    console.log(`  App:    http://localhost:${config.port}`);
    console.log(`  Health: http://localhost:${config.port}/api/health`);
  });

  // Friendly message when the port is already taken
  server.on("error", err => {
    if (err.code === "EADDRINUSE") {
      console.error(`Port ${config.port} is already in use. Stop the other server or change PORT in backend/.env.`);
      process.exit(1);
    }
    throw err;
  });
}

start();
