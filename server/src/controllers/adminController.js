const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) {
    const rx = new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const users = await User.find(filter).sort({ isApproved: 1, createdAt: -1 }).limit(200).lean();
  res.json({ users });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const { isActive, isApproved } = req.body;
  if (String(req.user._id) === req.params.id) throw new ApiError(400, 'You cannot change your own account');
  const update = {};
  if (typeof isActive === 'boolean') update.isActive = isActive;
  if (typeof isApproved === 'boolean') update.isApproved = isApproved;
  const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user });
});
