const User = require('../models/User');
const Token = require('../models/Token');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const {sendEmail} = require('../utils/sendEmail');
const logger = require('../utils/logger');

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  const { name, phone, email, city, role, password } = req.body;

  if (!phone || !password || !name || !role || !city) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide all required fields' 
    });
  }

  try {
    // Check if user exists by phone or email (if email provided)
    let user = await User.findOne({
      $or: [
        { phone },
        ...(email ? [{ email: email.toLowerCase() }] : [])
      ]
    });

    if (user) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists with this phone number or email' 
      });
    }

    user = new User({ 
      name, 
      phone, 
      email: email ? email.toLowerCase() : undefined, 
      city, 
      role, 
      password 
    });
    
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
    });
  } catch (err) {
    logger.error('Register error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide email and password' 
    });
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Clean up old refresh tokens for this user
    await Token.deleteMany({ 
      userId: user._id, 
      expiresAt: { $lt: new Date() } 
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Calculate expiry based on environment variable
    const refreshTokenExpiry = process.env.REFRESH_TOKEN_EXPIRES_IN;
    let expiryMs;
    
    if (refreshTokenExpiry.endsWith('d')) {
      expiryMs = parseInt(refreshTokenExpiry) * 24 * 60 * 60 * 1000;
    } else if (refreshTokenExpiry.endsWith('h')) {
      expiryMs = parseInt(refreshTokenExpiry) * 60 * 60 * 1000;
    } else {
      expiryMs = 7 * 24 * 60 * 60 * 1000; // Default 7 days
    }

    await Token.create({
      userId: user._id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + expiryMs),
    });

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        city: user.city,
        role: user.role,
      },
      accessToken,
      refreshToken,
    });
  } catch (err) {
    logger.error('Login error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Forgot Password
// @route   POST /api/auth/forgot-password
// In auth.controller.js, update the forgotPassword function:

exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() });
    
    if (!user) {
      return res.status(200).json({ 
        success: true, 
        message: 'If email exists, a reset link was sent.' 
      });
    }

    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.BASE_URL}/api/auth/reset-password/${token}`;
    
    try {
      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request - Heatwave API',
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>Hello ${user.name},</p>
            <p>You requested a password reset for your Heatwave account. Click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="display: inline-block; padding: 12px 30px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
                Reset Password
              </a>
            </div>
            <p><strong>Important:</strong> This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request this password reset, please ignore this email and your password will remain unchanged.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="font-size: 12px; color: #666;">
              If the button doesn't work, copy and paste this link into your browser:<br>
              <a href="${resetUrl}">${resetUrl}</a>
            </p>
          </div>
        `,
        text: `
          Password Reset Request
          
          Hello ${user.name},
          
          You requested a password reset for your Heatwave account.
          Click this link to reset your password: ${resetUrl}
          
          This link will expire in 1 hour.
          
          If you didn't request this, please ignore this email.
        `
      });

      res.json({ 
        success: true, 
        message: 'Password reset link sent to email.' 
      });
    } catch (emailError) {
      // Cleanup on email failure
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      
      logger.error('Email sending failed:', emailError.message);
      return res.status(500).json({ 
        success: false, 
        message: 'Email could not be sent. Please try again later.' 
      });
    }
  } catch (err) {
    logger.error('Forgot password error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// @desc    Reset Password
// @route   POST /api/auth/reset-password/:token
exports.resetPassword = async (req, res) => {
  try {
    const user = await User.findOne({
      resetPasswordToken: req.params.token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid or expired token' 
      });
    }

    user.password = req.body.newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    // Invalidate all refresh tokens for this user
    await Token.updateMany(
      { userId: user._id },
      { blacklisted: true }
    );

    res.json({ 
      success: true, 
      message: 'Password updated successfully' 
    });
  } catch (err) {
    logger.error('Reset password error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Refresh Access Token
// @route   POST /api/auth/refresh
exports.refreshToken = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ 
      success: false, 
      message: 'Refresh token required' 
    });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    
    const tokenRecord = await Token.findOne({
      token: refreshToken,
      userId: decoded.userId,
      blacklisted: false,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenRecord) {
      return res.status(403).json({ 
        success: false, 
        message: 'Invalid or expired refresh token' 
      });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const newAccessToken = generateAccessToken(user);
    
    res.json({ 
      success: true, 
      accessToken: newAccessToken 
    });
  } catch (err) {
    logger.error('Refresh token error:', err.message);
    res.status(403).json({ 
      success: false, 
      message: 'Invalid refresh token' 
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
exports.logout = async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    try {
      await Token.updateOne(
        { token: refreshToken },
        { blacklisted: true }
      );
    } catch (err) {
      logger.error('Logout error:', err.message);
    }
  }

  res.json({ 
    success: true, 
    message: 'Logged out successfully' 
  });
};
