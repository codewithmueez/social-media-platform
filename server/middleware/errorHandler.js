function errorHandler(err, req, res, next) {
  console.error("Error:", err.message);

  if (err.name === "ValidationError") {
    return res
      .status(400)
      .json({ errors: Object.values(err.errors).map((e) => e.message) });
  }
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ error: "Invalid value for " + err.path + "." });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? "Internal server error" : err.message,
  });
}

module.exports = errorHandler;
