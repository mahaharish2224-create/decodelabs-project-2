// middleware/asyncHandler.js
// -----------------------------------------------------------------------
// PROBLEM: Every controller function that talks to MongoDB is "async"
// and can throw errors (e.g. database down, invalid data). Normally
// we'd have to wrap EVERY controller in try/catch, like this:
//
//   const getTasks = async (req, res, next) => {
//     try {
//       const tasks = await Task.find();
//       res.json(tasks);
//     } catch (error) {
//       next(error); // forward to errorHandler.js
//     }
//   };
//
// That's a lot of repeated boilerplate. asyncHandler solves this by
// wrapping a controller function and automatically catching any errors,
// forwarding them to next() for us.
// -----------------------------------------------------------------------

// asyncHandler takes a controller function (fn) as input...
const asyncHandler = (fn) => {
  // ...and returns a NEW function that Express will actually call.
  return (req, res, next) => {
    // Promise.resolve(fn(...)) runs our controller.
    // If the controller (an async function) throws/rejects,
    // .catch(next) automatically sends that error to next(),
    // which Express then routes to our errorHandler.js middleware.
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncHandler;
