const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { authenticateLDAP } = require('../services/ldapAuth');
const { protect } = require('../middleware/auth');

/**
 * @route   POST /api/auth/register
 * @desc    Registers a new Admin, Manager, or Staff user. Hashes the password and signs a token.
 * @access  Public
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, code, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng điền đầy đủ tên, email và mật khẩu.'
      });
    }

    // Check if user email is unique
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'Địa chỉ email này đã được sử dụng.'
      });
    }

    // Check if staff code is unique if provided
    if (code) {
      const codeExists = await User.findOne({ where: { code } });
      if (codeExists) {
        return res.status(400).json({
          success: false,
          message: 'Mã số nhân viên này đã tồn tại.'
        });
      }
    }

    // Validate role
    if (role && !['Admin', 'Manager', 'Staff'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Vai trò người dùng không hợp lệ (Phải là Admin, Manager hoặc Staff).'
      });
    }

    // Salt and hash the password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user in DB
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: role || 'Staff',
      code,
      department
    });

    // Create JWT Token
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        code: user.code,
        department: user.department,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticates credentials and returns user payload with JWT
 * @access  Public
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password, useLdap } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp email và mật khẩu.' });
    }

    let user;

    if (useLdap) {
      // Authenticate against Directory Service (Mock)
      const ldapResult = await authenticateLDAP(email, password);
      if (!ldapResult.success) {
        return res.status(401).json({ success: false, message: 'Xác thực LDAP thất bại.' });
      }
      // If LDAP user doesn't exist in local DB, create them (Just-in-Time provisioning)
      user = await User.findOne({ where: { email } });
      if (!user) {
        user = await User.create({
          name: ldapResult.user.name,
          email: ldapResult.user.email,
          passwordHash: 'ldap_managed',
          role: ldapResult.user.role,
          department: ldapResult.user.department
        });
      }
    } else {
      // Standard local DB authentication
      user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng.' });
      }

      if (user.isActive === false) {
        return res.status(403).json({
          success: false,
          message: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.'
        });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Tài khoản hoặc mật khẩu không chính xác.'
        });
      }
    }

    // Update last active time for Online status
    user.lastActiveAt = new Date();
    await user.save();

    // Create JWT Token
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });

    // Return profile. Data decrypted transparently via Sequelize getters.
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        code: user.code,
        department: user.department,
        avatar: user.avatar,
        phone: user.phone,
        personalEmail: user.personalEmail,
        address: user.address,
        bio: user.bio
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Retrieves profile details of current logged-in user
 * @access  Private
 */
router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['passwordHash'] }
    });

    // Update last active time (heartbeat)
    user.lastActiveAt = new Date();
    await user.save();

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logs out user and clears online status
 * @access  Private
 */
router.post('/logout', protect, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (user) {
      user.lastActiveAt = null;
      await user.save();
    }
    res.json({ success: true, message: 'Đăng xuất thành công' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
