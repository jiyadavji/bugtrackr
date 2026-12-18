require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing. Copy .env.example to .env first.');
    process.exit(1);
  }
  try {
    await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bugtrackr');
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Make sure MongoDB is running, or set MONGO_URI to your Atlas connection string.');
    process.exit(1);
  }
}

start();
