// models/Task.js
// -----------------------------------------------------------------------
// This file defines the SHAPE of a "Task" document that will be stored
// in MongoDB. This is called a "Schema" in Mongoose. Think of it like a
// blueprint/template that every task document must follow.
// -----------------------------------------------------------------------

// Import mongoose so we can use its Schema and model features.
const mongoose = require("mongoose");

// Create a new Schema. A Schema defines the fields of a document,
// their data types, and rules like "required" or "default".
const taskSchema = new mongoose.Schema(
  {
    // ---------- TITLE ----------
    title: {
      type: String, // Must be text
      required: [true, "Title is required"], // Cannot be empty; custom error message
      trim: true, // Removes extra spaces from beginning/end, e.g. "  Buy milk  " -> "Buy milk"
      minlength: [3, "Title must be at least 3 characters long"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    // ---------- DESCRIPTION ----------
    description: {
      type: String,
      trim: true,
      default: "", // Optional field, so if not provided it defaults to an empty string
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    // ---------- PRIORITY ----------
    priority: {
      type: String,
      // "enum" restricts the value to ONLY these three options.
      // If someone sends "urgent", Mongoose will reject it automatically.
      enum: {
        values: ["Low", "Medium", "High"],
        message: "Priority must be one of: Low, Medium, High",
      },
      default: "Medium", // If not provided, defaults to "Medium"
    },

    // ---------- DUE DATE ----------
    dueDate: {
      type: Date, // Mongoose will store this as a real JavaScript Date object
      required: [true, "Due date is required"],
    },

    // ---------- STATUS ----------
    status: {
      type: String,
      enum: {
        values: ["Pending", "Completed"],
        message: "Status must be either Pending or Completed",
      },
      default: "Pending", // Every new task starts as "Pending"
    },
  },
  {
    // The "timestamps" option automatically adds two fields for us:
    // createdAt -> set once, when the document is first created
    // updatedAt -> updated automatically every time we save/update the document
    // This saves us from writing that logic manually.
    timestamps: true,
  }
);

// mongoose.model(name, schema) does two things:
// 1. Compiles the schema into a "Model" (a class we can use to create/find/update/delete documents)
// 2. MongoDB will automatically create a collection called "tasks"
//    (mongoose lowercases the name "Task" and pluralizes it to "tasks")
const Task = mongoose.model("Task", taskSchema);

// Export the model so controllers can import and use it.
module.exports = Task;
