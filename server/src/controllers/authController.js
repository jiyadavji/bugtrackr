const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) throw new AppError('Name, email and password are required', 400);
  if (typeof password !== 'string' || password.length < 6)
    throw new AppError('Password must be at least 6 characters', 400);

  const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existing) throw new AppError('Email is already registered', 409);

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed });

  res.status(201).json({ success: true, token: signToken(user._id), user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required', 400);

  // password has select:false, so ask for it explicitly
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  const ok = user && (await bcrypt.compare(String(password), user.password));
  if (!ok) throw new AppError('Invalid email or password', 401);

  res.json({ success: true, token: signToken(user._id), user: publicUser(user) });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
