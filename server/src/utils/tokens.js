const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const signAccess = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });

const signRefresh = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d', jwtid: crypto.randomUUID() });

// refresh tokens are stored hashed, so a database leak does not expose live sessions
const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');

const prod = process.env.NODE_ENV === 'production';
const cookieOptions = {
  httpOnly: true,
  secure: prod,
  sameSite: prod ? 'none' : 'lax',
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

module.exports = { signAccess, signRefresh, hash, cookieOptions };
