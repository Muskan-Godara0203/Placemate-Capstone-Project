const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccess, signRefresh, hash, cookieOptions } = require('../utils/tokens');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

const issueTokens = async (user, res, status = 200) => {
  const access = signAccess(user);
  const refresh = signRefresh(user);
  await User.updateOne({ _id: user._id }, { $push: { refreshTokens: { $each: [hash(refresh)], $slice: -5 } } });
  res.cookie('refreshToken', refresh, cookieOptions);
  res.status(status).json({ accessToken: access, user: publicUser(user) });
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'student' } = req.body;
  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required');
  if (!['student', 'officer'].includes(role)) throw new ApiError(400, 'Role must be student or officer');
  if (await User.findOne({ email: email.toLowerCase() })) throw new ApiError(409, 'Email already registered');

  const user = await User.create({ name, email, password, role, isApproved: role === 'student' });
  if (role === 'student') await StudentProfile.create({ user: user._id });

  if (role === 'officer') {
    return res.status(201).json({ pending: true, message: 'Account created. An admin must approve it before you can log in.' });
  }
  await issueTokens(user, res, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new ApiError(401, 'Incorrect email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  if (!user.isApproved) throw new ApiError(403, 'Your account is waiting for admin approval');
  await issueTokens(user, res);
});

// refresh token rotation + reuse detection
exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new ApiError(401, 'No session');
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, 'Session expired');
  }
  const user = await User.findById(decoded.id).select('+refreshTokens');
  if (!user || !user.isActive) throw new ApiError(401, 'Account unavailable');

  if (!user.refreshTokens.includes(hash(token))) {
    // a token that was already used is being replayed: kill every session
    await User.updateOne({ _id: user._id }, { $set: { refreshTokens: [] } });
    res.clearCookie('refreshToken', { ...cookieOptions, maxAge: undefined });
    throw new ApiError(401, 'Session invalid, please log in again');
  }
  await User.updateOne({ _id: user._id }, { $pull: { refreshTokens: hash(token) } });
  await issueTokens(user, res);
});

exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) await User.updateOne({ refreshTokens: hash(token) }, { $pull: { refreshTokens: hash(token) } });
  res.clearCookie('refreshToken', { ...cookieOptions, maxAge: undefined });
  res.json({ message: 'Logged out' });
});

exports.me = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));
