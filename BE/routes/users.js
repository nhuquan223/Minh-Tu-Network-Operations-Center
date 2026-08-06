const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { User, AuditLog } = require('../models');
const { protect, authorize } = require('../middleware/auth');

/**
 * @route   PUT /api/users/profile
 * @desc    Updates profile information (phone, personalEmail, address, bio, avatar) of logged-in user
 * @access  Private
 */
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { phone, personalEmail, address, bio, avatar } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng.'
      });
    }

    // Assigning properties. Getters/setters will encrypt phone/personalEmail under the hood.
    if (phone !== undefined) user.phone = phone;
    if (personalEmail !== undefined) user.personalEmail = personalEmail;
    if (address !== undefined) user.address = address;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    // Fetch updated user without password_hash
    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['passwordHash'] }
    });

    res.json({
      success: true,
      message: 'Cập nhật thông tin cá nhân thành công!',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/users
 * @desc    Get all users (Admin only)
 * @access  Private/Admin
 */
router.get('/', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['passwordHash', 'phone', 'personalEmail', 'address', 'bio'] },
      order: [['id', 'DESC']]
    });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/users
 * @desc    Create a new user (Admin only)
 * @access  Private/Admin
 */
router.post('/', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { name, email, password, role, code, department } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin bắt buộc.' });
    }

    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Email đã tồn tại.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      code,
      department,
      isActive: true
    });

    // Audit Log
    await AuditLog.create({
      userId: req.user.id,
      action: 'CREATE',
      resourceName: 'User',
      resourceId: user.id.toString(),
      details: `Tạo tài khoản mới: ${email}`
    });

    res.status(201).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/users/:id/toggle-status
 * @desc    Toggle user active status (Admin only)
 * @access  Private/Admin
 */
router.put('/:id/toggle-status', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const targetUserId = parseInt(req.params.id, 10);
    
    // Ngăn chặn tự sát (Self-Deletion)
    if (req.user.id === targetUserId) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không thể khóa tài khoản của chính mình!'
      });
    }

    const targetUser = await User.findByPk(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    targetUser.isActive = !targetUser.isActive;
    await targetUser.save();

    // Audit Log
    await AuditLog.create({
      userId: req.user.id,
      action: 'TOGGLE_STATUS',
      resourceName: 'User',
      resourceId: targetUser.id.toString(),
      details: `Thay đổi trạng thái tài khoản thành: ${targetUser.isActive ? 'Active' : 'Locked'}`
    });

    res.json({
      success: true,
      message: `Tài khoản đã được ${targetUser.isActive ? 'mở khóa' : 'khóa'} thành công.`,
      isActive: targetUser.isActive
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Edit user info (Admin only)
 * @access  Private/Admin
 */
router.put('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { name, email, role, code, department, phone, isActive } = req.body;
    const targetUserId = parseInt(req.params.id, 10);

    const targetUser = await User.findByPk(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    if (email && email !== targetUser.email) {
      const emailExists = await User.findOne({ where: { email } });
      if (emailExists) {
        return res.status(400).json({ success: false, message: 'Email đã tồn tại.' });
      }
      targetUser.email = email;
    }

    if (name) targetUser.name = name;
    if (role) targetUser.role = role;
    if (code !== undefined) targetUser.code = code;
    if (department !== undefined) targetUser.department = department;
    if (phone !== undefined) targetUser.phone = phone; // Store phone since we show it in UI
    if (isActive !== undefined && req.user.id !== targetUserId) targetUser.isActive = isActive; // Allow Admin to edit status

    await targetUser.save();

    res.json({
      success: true,
      message: 'Cập nhật thông tin thành công.',
      user: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        code: targetUser.code,
        department: targetUser.department,
        phone: targetUser.phone,
        isActive: targetUser.isActive
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Soft delete a user (Admin only)
 * @access  Private/Admin
 */
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const targetUserId = parseInt(req.params.id, 10);
    
    if (req.user.id === targetUserId) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không thể xóa tài khoản của chính mình!'
      });
    }

    const targetUser = await User.findByPk(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng.' });
    }

    // Soft delete the user (populates deletedAt)
    await targetUser.destroy();

    // Audit Log
    await AuditLog.create({
      userId: req.user.id,
      action: 'DELETE',
      resourceName: 'User',
      resourceId: targetUserId.toString(),
      details: `Đã xóa mềm (Soft Delete) người dùng: ${targetUser.email}`
    });

    res.json({
      success: true,
      message: 'Đã xóa người dùng thành công (Soft Delete).'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
