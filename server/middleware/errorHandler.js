// Error middleware: FOUR parameters, and it must be registered last
function errorHandler(err, req, res, next) {
  console.error("Error:", err.message);

  const status = err.status || 500;

  res.status(status).json({
    error: status === 500 ? "Internal server error" : err.message,
  });
}

module.exports = errorHandler;
