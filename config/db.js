// config/db.js
// -----------------------------------------------------------------------
// This file is responsible for ONE job only: connecting our app to
// MongoDB using Mongoose. Keeping it separate from server.js keeps our
// code organized (this is called "separation of concerns").
// -----------------------------------------------------------------------

// Import the mongoose library. Mongoose lets us talk to MongoDB using
// JavaScript objects/functions instead of writing raw MongoDB queries.
const mongoose = require("mongoose");

// We create an "async" function because connecting to a database takes
// time (it's a network operation), and we want to "await" the result
// instead of freezing the rest of our program while waiting.
const connectDB = async () => {
  try {
    // mongoose.connect() returns a Promise. We use "await" to pause
    // this function until the connection succeeds or fails.
    // process.env.MONGO_URI reads the connection string from our .env file.
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If we reach this line, the connection was successful.
    // conn.connection.host tells us which MongoDB server we connected to.
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If mongoose.connect() throws an error (wrong URI, DB down, etc.),
    // we catch it here instead of crashing silently.
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);

    // process.exit(1) stops the entire Node.js application.
    // Exit code 1 means "exited with an error" (0 would mean success).
    // There's no point running an API server that has no database.
    process.exit(1);
  }
};

// Export this function so server.js can import and call it.
module.exports = connectDB;
