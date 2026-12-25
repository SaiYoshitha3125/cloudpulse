const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess } = require('../utils/apiResponse');
const { sendWelcomeEmail } = require('../utils/emailService');

const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    // Role is always forced to 'engineer' on public registration to prevent privilege escalation
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'engineer',
    });

    const token = signToken(user._id);
    res.cookie('token', token, getCookieOptions());

    let emailSent = false;
    try {
      const emailResult = await sendWelcomeEmail({ to: user.email, name: user.name });
      emailSent = Boolean(emailResult?.sent);
    } catch (emailErr) {
      console.error('Failed to send registration email:', emailErr.message);
    }

    return sendSuccess(res, 201, 'Registration successful', {
      user: formatUser(user),
      token,
      emailSent,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = signToken(user._id);
    res.cookie('token', token, getCookieOptions());

    return sendSuccess(res, 200, 'Login successful', {
      user: formatUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  });
  return sendSuccess(res, 200, 'Logged out successfully');
};

const getMe = async (req, res) => {
  return sendSuccess(res, 200, 'Authenticated user retrieved', {
    user: formatUser(req.user),
  });
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name !== undefined && name.trim().length >= 2) {
      user.name = name.trim();
    }
    if (avatar !== undefined) {
      user.avatar = avatar.trim();
    }

    await user.save();
    return sendSuccess(res, 200, 'Profile updated successfully', {
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
};
