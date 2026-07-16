// middleware/validateTask.js
// -----------------------------------------------------------------------
// "Middleware" in Express is just a function that runs BETWEEN the
// incoming request and your final route handler (controller).
// It has access to (req, res, next).
// Calling next() passes control to the next function in line.
// Not calling next() (e.g. sending a response instead) stops the chain.
//
// This particular middleware checks that the data sent by the client
// (req.body) is valid BEFORE we try to save it to the database.
// This gives us cleaner, more predictable error messages.
// -----------------------------------------------------------------------

// This function validates data for CREATING a new task (POST /tasks).
const validateCreateTask = (req, res, next) => {
  // Destructure (pull out) the fields we expect from the request body.
  const { title, priority, dueDate, status } = req.body;

  // We'll collect all validation problems in this array,
  // so the user sees ALL mistakes at once instead of one at a time.
  const errors = [];

  // ---- Validate title ----
  // !title catches: undefined, null, empty string ""
  // .trim() removes whitespace so "   " (just spaces) is also caught
  if (!title || title.trim().length === 0) {
    errors.push("Title is required and cannot be empty");
  } else if (title.trim().length < 3) {
    errors.push("Title must be at least 3 characters long");
  }

  // ---- Validate priority (optional field, but if given, must be valid) ----
  const allowedPriorities = ["Low", "Medium", "High"];
  if (priority && !allowedPriorities.includes(priority)) {
    errors.push(`Priority must be one of: ${allowedPriorities.join(", ")}`);
  }

  // ---- Validate status (optional field, but if given, must be valid) ----
  const allowedStatuses = ["Pending", "Completed"];
  if (status && !allowedStatuses.includes(status)) {
    errors.push(`Status must be one of: ${allowedStatuses.join(", ")}`);
  }

  // ---- Validate dueDate ----
  if (!dueDate) {
    errors.push("Due date is required");
  } else if (isNaN(Date.parse(dueDate))) {
    // Date.parse() returns NaN if the string cannot be understood as a date.
    // Example of a bad value: "not-a-date"
    errors.push("Due date must be a valid date (e.g. 2025-12-31)");
  }

  // If we found any problems, stop here and respond with 400 Bad Request.
  // We do NOT call next() because we don't want the request to continue
  // to the controller — the data is invalid.
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors, // array of all error strings
    });
  }

  // No problems found — hand control over to the next middleware/controller.
  next();
};

// This function validates data for UPDATING a task (PUT /tasks/:id).
// Update requests can be partial, so we only validate fields that are
// actually present in the request body (nothing is strictly "required"
// here because the task already exists in the database).
const validateUpdateTask = (req, res, next) => {
  const { title, priority, dueDate, status } = req.body;
  const errors = [];

  // Only validate title IF the client is trying to change it.
  if (title !== undefined && title.trim().length < 3) {
    errors.push("Title must be at least 3 characters long");
  }

  const allowedPriorities = ["Low", "Medium", "High"];
  if (priority !== undefined && !allowedPriorities.includes(priority)) {
    errors.push(`Priority must be one of: ${allowedPriorities.join(", ")}`);
  }

  const allowedStatuses = ["Pending", "Completed"];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    errors.push(`Status must be one of: ${allowedStatuses.join(", ")}`);
  }

  if (dueDate !== undefined && isNaN(Date.parse(dueDate))) {
    errors.push("Due date must be a valid date (e.g. 2025-12-31)");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  next();
};

// Export both functions so routes.js can use whichever one it needs.
module.exports = { validateCreateTask, validateUpdateTask };
