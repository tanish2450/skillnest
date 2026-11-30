/* =========================================================
   middleware/logger.js – prints one line per request
   e.g.  POST /api/auth/login 400 3ms
   ========================================================= */

function logger(req, res, next) {
  const start = Date.now();
  // "finish" fires after the response has been sent
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}

module.exports = logger;
