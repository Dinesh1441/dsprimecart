export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` })
}

export function errorHandler(err, _req, res, _next) {
  console.error("❌", err)

  if (err.name === "ZodError") {
    return res.status(400).json({
      message: "Validation failed",
      errors: err.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    })
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message })
  }

  if (err.code === 11000) {
    return res
      .status(409)
      .json({ message: "Duplicate key", key: Object.keys(err.keyValue)[0] })
  }

  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  })
}