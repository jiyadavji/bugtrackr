// Wraps an async route handler so rejected promises go to Express error middleware
// (Express 4 does not do this by itself).
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
