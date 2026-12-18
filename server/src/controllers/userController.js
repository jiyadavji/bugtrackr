const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// Used by the UI to fill the "assignee" dropdown
exports.listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('name email').sort('name');
  res.json({ success: true, users });
});
