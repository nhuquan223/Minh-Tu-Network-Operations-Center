const express = require('express');
const router = express.Router();
const { Alert } = require('../models');
const { protect, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/alerts
 * @desc    Retrieves a list of system alerts
 * @access  Private (Admin, Manager, Staff)
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, severity } = req.query;
    const whereClause = {};

    if (status) {
      whereClause.status = status;
    }
    if (severity) {
      whereClause.severity = severity;
    }

    const alerts = await Alert.findAll({
      where: whereClause,
      order: [['timestamp', 'DESC']]
    });

    res.json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/alerts/:id/clear
 * @desc    Clears / acknowledges an active alert
 * @access  Private (Admin, Manager only)
 */
router.put('/:id/clear', protect, authorize('Admin', 'Manager'), async (req, res, next) => {
  try {
    const alert = await Alert.findByPk(req.params.id);
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy cảnh báo.'
      });
    }

    alert.status = 'Cleared';
    await alert.save();

    res.json({
      success: true,
      message: 'Đã giải tỏa cảnh báo thành công!',
      alert
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
