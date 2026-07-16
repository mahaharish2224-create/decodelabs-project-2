// middleware/errorHandler.js
// -----------------------------------------------------------------------
// This is a "global error-handling middleware". Express recognizes it as
// special because it takes FOUR arguments: (err, req, res, next) instead
// of the usual three. Whenever any route calls next(error), or throws
// an error inside an async function we've wrapped properly, Express
// skips straight to this function.
//
// Benefit: our controllers stay clean — they don't need repetitive
// try/catch blocks writing the same error-response JSON everywhere.
// -----------------------------------------------------------------------

const errorHandler = (err, req, res, next) => {
  // Log the full error on the server console — very useful for debugging
  // during development. In a real production app you might use a proper
  // logging tool instead of console.error.
  console.error("🔥 Error:", err.message);

  // Default values in case we can't identify a more specific error type.
  let statusCode = err.statusCode || 500; // 500 = Internal Server Error
  let message = err.message || "Server Error";

  // ---- Handle Mongoose "CastError" ----
  // This happens when someone passes an invalid MongoDB ObjectId,
  // e.g. GET /tasks/12345 (too short/invalid format to be a real _id).
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ID format: ${err.value}`;
  }

  // ---- Handle Mongoose "ValidationError" ----
  // This happens if invalid data slips through to Task.create()/save()
  // and Mongoose's own schema validation rejects it (a safety net,
  // even though we already validate in middleware/validateTask.js).
  if (err.name === "ValidationError") {
    statusCode = 400;
    // err.errors is an object; Object.values() turns it into an array,
    // then .map() extracts just the human-readable messages.
    message = Object.values(err.errors).map((val) => val.message);
  }

  // ---- Handle Mongoose duplicate key error ----
  // Error code 11000 means a "unique" field constraint was violated.
  // (Not used in this basic project, but good practice to handle it.)
  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate field value entered";
  }

  // Send ONE consistent JSON error shape for the entire API.
  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
