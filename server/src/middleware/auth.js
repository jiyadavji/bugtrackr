const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Protects a route: expects header  Authorization: Bearer <token>
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new AppError('Not authenticated: token missing', 401);

  const token = header.split(' ')[1];
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new AppError('Not authenticated: invalid or expired token', 401);
  }

  const user = await User.findById(payload.id);
  if (!user) throw new AppError('Not authenticated: user no longer exists', 401);

  req.user = user;
  next();
});

module.exports = { protect };
