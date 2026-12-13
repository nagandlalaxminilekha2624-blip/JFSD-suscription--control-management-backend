const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { jwtSecret, jwtExpiresIn, adminSecret } = require('../config/env');

const respond = (res, status, user) => {
  const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: jwtExpiresIn });
  const { _id, name, email, role } = user;
  res.status(status).json({ success: true, token, user: { id: _id, name, email, role } });
};

// Rejects non-string input (also blocks query injection like {"$ne": null})
const requireStrings = (body = {}, fields) => {
  for (const f of fields) {
    if (typeof body[f] !== 'string' || !body[f].trim()) throw new ApiError(400, `${f} is required`);
  }
};

exports.register = asyncHandler(async (req, res) => {
  requireStrings(req.body, ['name', 'email', 'password']);
  const { name, email, password, role = 'USER', adminKey } = req.body;

  if (password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
  if (!['USER', 'ADMIN'].includes(role)) throw new ApiError(400, 'Invalid role');
  // Only someone who knows the secret key can become ADMIN
  if (role === 'ADMIN' && adminKey !== adminSecret) throw new ApiError(403, 'Invalid admin key');

  if (await User.exists({ email: email.trim().toLowerCase() })) throw new ApiError(409, 'Email already registered');

  const user = await User.create({ name, email, role, password: await bcrypt.hash(password, 10) });
  respond(res, 201, user);
});

exports.login = asyncHandler(async (req, res) => {
  requireStrings(req.body, ['email', 'password']);
  const user = await User.findOne({ email: req.body.email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  respond(res, 200, user);
});

exports.me = asyncHandler(async (req, res) => res.json({ success: true, user: req.user }));
