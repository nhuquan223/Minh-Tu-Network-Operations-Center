const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { protect } = require('../middleware/auth');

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

module.exports = router;
