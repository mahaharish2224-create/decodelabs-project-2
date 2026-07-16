// controllers/taskController.js
// -----------------------------------------------------------------------
// CONTROLLERS contain the actual business logic for each route:
// talking to the database, deciding what response to send back, etc.
// Routes (in routes/taskRoutes.js) just point a URL + HTTP method to
// one of these functions.
// -----------------------------------------------------------------------

// Import our Task model so we can query the "tasks" collection in MongoDB.
const Task = require("../models/Task");

// Import our asyncHandler wrapper so we don't need try/catch everywhere.
const asyncHandler = require("../middleware/asyncHandler");

// -----------------------------------------------------------------------
// @desc    Create a new task
// @route   POST /tasks
// @access  Public
// -----------------------------------------------------------------------
const createTask = asyncHandler(async (req, res) => {
  // req.body contains the JSON data the client sent us.
  // Destructure only the fields we care about (ignores anything extra
  // the client might accidentally send, which is a small security plus).
  const { title, description, priority, dueDate, status } = req.body;

  // Task.create() builds a new document AND saves it to MongoDB in one step.
  // If a field is undefined here (e.g. description wasn't sent),
  // Mongoose will fall back to the "default" value defined in the schema.
  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    status,
  });

  // 201 = "Created" — the correct status code for a successful POST
  // that resulted in a new resource being made.
  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: task,
  });
});

// -----------------------------------------------------------------------
// @desc    Get all tasks (supports optional filtering & sorting)
// @route   GET /tasks
// @access  Public
// -----------------------------------------------------------------------
const getTasks = asyncHandler(async (req, res) => {
  // req.query holds URL query parameters, e.g. /tasks?status=Pending
  const { status, priority, sortBy } = req.query;

  // Build a "filter" object dynamically based on what the client sent.
  // If they didn't ask to filter by status/priority, we don't add that key,
  // and Task.find({}) will simply return everything.
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  // Task.find(filter) returns an array of ALL matching documents.
  let query = Task.find(filter);

  // Optional sorting, e.g. /tasks?sortBy=dueDate or /tasks?sortBy=-createdAt
  // A "-" prefix means descending order in Mongoose's sort syntax.
  if (sortBy) {
    query = query.sort(sortBy);
  } else {
    query = query.sort("-createdAt"); // newest tasks first, by default
  }

  const tasks = await query;

  // 200 = "OK" — standard success status code for GET requests.
  res.status(200).json({
    success: true,
    count: tasks.length, // handy for the frontend to know how many came back
    data: tasks,
  });
});

// -----------------------------------------------------------------------
// @desc    Get a single task by its MongoDB _id
// @route   GET /tasks/:id
// @access  Public
// -----------------------------------------------------------------------
const getTaskById = asyncHandler(async (req, res) => {
  // req.params.id comes from the ":id" part of the route path.
  const task = await Task.findById(req.params.id);

  // If no document matches that id, findById returns null.
  // We must handle this ourselves — Mongoose won't throw an error for it.
  if (!task) {
    // Build an Error object with a "statusCode" property.
    // Our errorHandler.js middleware knows how to read this property.
    const error = new Error(`Task not found with id ${req.params.id}`);
    error.statusCode = 404; // "Not Found"
    throw error; // asyncHandler will catch this and forward to next()
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

// -----------------------------------------------------------------------
// @desc    Update an existing task (title, description, priority, etc.)
// @route   PUT /tasks/:id
// @access  Public
// -----------------------------------------------------------------------
const updateTask = asyncHandler(async (req, res) => {
  // findByIdAndUpdate(id, updates, options)
  //   new: true          -> return the UPDATED document, not the old one
  //   runValidators: true -> re-run our schema's validation rules
  //                          (e.g. enum checks) on the updated fields
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    const error = new Error(`Task not found with id ${req.params.id}`);
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: task,
  });
});

// -----------------------------------------------------------------------
// @desc    Delete a task
// @route   DELETE /tasks/:id
// @access  Public
// -----------------------------------------------------------------------
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    const error = new Error(`Task not found with id ${req.params.id}`);
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
    data: {}, // nothing left to return since it's deleted
  });
});

// -----------------------------------------------------------------------
// @desc    Mark a task as completed
// @route   PATCH /tasks/:id/complete
// @access  Public
// -----------------------------------------------------------------------
const completeTask = asyncHandler(async (req, res) => {
  // We use PATCH here (not PUT) because we are only changing ONE field
  // (status), not replacing the whole resource. This is REST best practice.
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    { status: "Completed" },
    { new: true, runValidators: true }
  );

  if (!task) {
    const error = new Error(`Task not found with id ${req.params.id}`);
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json({
    success: true,
    message: "Task marked as completed",
    data: task,
  });
});

// Export every controller function so routes/taskRoutes.js can import them.
module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask,
};
