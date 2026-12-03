function notFound(req, res) {
  return res.status(404).json({ error: { message: "Route not found" } });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  return res.status(500).json({
    error: { message: "An unexpected server error occurred" },
  });
}

module.exports = { errorHandler, notFound };
