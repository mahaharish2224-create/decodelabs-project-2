// server.js
// -----------------------------------------------------------------------
// This is the ENTRY POINT of our application — the file we run with
// "node server.js" or "npm start". It ties everything else together:
// loads config, connects to the DB, sets up middleware, mounts routes,
// and starts listening for incoming requests.
// -----------------------------------------------------------------------

// dotenv reads key=value pairs from a ".env" file and loads them into
// process.env, so we can access them anywhere via process.env.VAR_NAME.
// .config() must be called as early as possible, before we use any
// environment variables (like process.env.MONGO_URI below).
require("dotenv").config();

// The Express framework — makes building web servers/APIs much simpler
// than using Node's raw built-in "http" module.
const express = require("express");

// Our own function (config/db.js) that connects to MongoDB via Mongoose.
const connectDB = require("./config/db");

// Router containing all /tasks endpoints.
const taskRoutes = require("./routes/taskRoutes");

// Our custom global error-handling middleware.
const errorHandler = require("./middleware/errorHandler");

// ---- Step 1: Connect to the database ----
// We call this once, when the server starts. Mongoose maintains this
// single connection and reuses it for every request afterward.
connectDB();

// ---- Step 2: Create the Express application ----
const app = express();

// ---- Step 3: Built-in middleware ----
// express.json() parses incoming requests that have a JSON body
// (Content-Type: application/json) and makes the data available as
// req.body. WITHOUT this line, req.body would be undefined.
app.use(express.json());

// A tiny custom logging middleware — just for learning purposes.
// It runs on EVERY request because it's mounted with app.use() and no path.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next(); // always call next() or the request will hang forever!
});

// ---- Step 4: A simple health-check / welcome route ----
// Useful to quickly confirm the server is alive by visiting "/" in a browser.
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "📝 To-Do List API is running. Try GET /tasks to see your tasks.",
  });
});

// ---- Step 5: Mount our task routes ----
// Every path defined inside routes/taskRoutes.js will now be PREFIXED
// with "/tasks". So router.route("/") becomes "/tasks",
// and router.route("/:id") becomes "/tasks/:id", etc.
app.use("/tasks", taskRoutes);

// ---- Step 6: Handle unknown routes (404) ----
// This middleware only runs if NONE of the routes above matched the
// incoming request — e.g. someone visits /banana, which doesn't exist.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ---- Step 7: Global error handler ----
// IMPORTANT: This must be the LAST app.use() call. Express identifies
// error-handling middleware by its 4 parameters (err, req, res, next),
// and only calls it when next(error) is triggered somewhere earlier.
app.use(errorHandler);

// ---- Step 8: Start listening for requests ----
// process.env.PORT reads the PORT value from our .env file.
// The "|| 5000" is a fallback in case PORT isn't defined for some reason.
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
