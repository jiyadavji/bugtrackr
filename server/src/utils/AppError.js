// An error that carries an HTTP status code, so controllers can just `throw` it
// and the central error handler turns it into a JSON response.
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
