// routes/taskRoutes.js
// -----------------------------------------------------------------------
// ROUTES define WHICH URL + HTTP method triggers WHICH controller
// function. This file doesn't contain any business logic itself —
// it just wires things together. Keeping routes separate from
// controllers is a very common, clean Express pattern.
// -----------------------------------------------------------------------

const express = require("express");

// express.Router() creates a "mini Express app" just for these routes.
// We'll attach it to the main app in server.js with app.use("/tasks", router).
const router = express.Router();

// Import the controller functions that actually do the work.
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask,
} = require("../controllers/taskController");

// Import our validation middleware.
const {
  validateCreateTask,
  validateUpdateTask,
} = require("../middleware/validateTask");

// -----------------------------------------------------------------------
// Route: /tasks
// -----------------------------------------------------------------------
// router.route("/") lets us chain multiple HTTP methods for the SAME
// path in a clean, readable way, instead of writing router.post("/tasks", ...)
// and router.get("/tasks", ...) separately.
router
  .route("/")
  // POST /tasks -> validateCreateTask runs FIRST, then createTask
  // (middleware runs left to right; next() passes control along the chain)
  .post(validateCreateTask, createTask)
  // GET /tasks -> no validation needed, straight to the controller
  .get(getTasks);

// -----------------------------------------------------------------------
// Route: /tasks/:id
// -----------------------------------------------------------------------
// ":id" is a "route parameter" — Express captures whatever value is in
// that position of the URL and makes it available as req.params.id.
router
  .route("/:id")
  .get(getTaskById)
  .put(validateUpdateTask, updateTask)
  .delete(deleteTask);

// -----------------------------------------------------------------------
// Route: /tasks/:id/complete
// -----------------------------------------------------------------------
// PATCH is the correct HTTP verb for a partial update (just the status).
router.route("/:id/complete").patch(completeTask);

// Export the router so server.js can mount it onto the main app.
module.exports = router;
