const express = require('express');
const router = express.Router();
const { ServiceTransaction } = require('../models');
const { protect, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/transactions
 * @desc    Retrieves a list of service transactions (contracts, billing)
 * @access  Private (Admin, Manager, Staff)
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const { serviceType, paymentStatus } = req.query;
    const whereClause = {};

    if (serviceType) {
      whereClause.serviceType = serviceType;
    }
    if (paymentStatus) {
      whereClause.paymentStatus = paymentStatus;
    }

    const transactions = await ServiceTransaction.findAll({
      where: whereClause,
      order: [['transactionDate', 'DESC']]
    });

    res.json({
      success: true,
      count: transactions.length,
      transactions
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/transactions
 * @desc    Creates a new transaction / billing log
 * @access  Private (Admin, Manager, Staff)
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const { customerName, serviceType, amount, paymentStatus } = req.body;

    if (!customerName || !serviceType || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ tên khách hàng, loại dịch vụ và số tiền.'
      });
    }

    // Generate random transaction code TX + 8 digits
    const transactionCode = 'TX' + Math.floor(10000000 + Math.random() * 90000000);

    const transaction = await ServiceTransaction.create({
      transactionCode,
      customerName,
      serviceType,
      amount,
      paymentStatus: paymentStatus || 'Paid',
      transactionDate: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Ghi nhận giao dịch thành công!',
      transaction
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/transactions/:id
 * @desc    Get detailed transaction
 * @access  Private
 */
router.get('/:id', protect, async (req, res, next) => {
  try {
    const transaction = await ServiceTransaction.findByPk(req.params.id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Giao dịch không tồn tại.'
      });
    }
    res.json({
      success: true,
      transaction
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
