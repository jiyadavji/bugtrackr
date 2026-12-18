const mongoose = require('mongoose');

// Connects to MongoDB. Called once from server.js (and from the tests).
async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = connectDB;
