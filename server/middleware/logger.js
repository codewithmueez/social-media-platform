// Logs one line per request, after the response has been sent
function logger(req, res, next) {
  const start = Date.now();

  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`,
    );
  });

  next(); // pass control to the next middleware or route
}

module.exports = logger;
