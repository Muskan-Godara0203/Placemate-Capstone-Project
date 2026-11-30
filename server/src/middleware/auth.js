const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// verifies the access token and loads the user
exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new ApiError(401, 'Please log in to continue');
  let decoded;
  try {
    decoded = jwt.verify(header.slice(7), process.env.JWT_ACCESS_SECRET);
  } catch {
    throw new ApiError(401, 'Session expired');
  }
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new ApiError(401, 'This account is not available');
  req.user = user;
  next();
});

// RBAC: authorize('officer', 'admin')
exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new ApiError(403, 'You do not have permission to do this'));

exports.staff = exports.authorize('officer', 'admin');
