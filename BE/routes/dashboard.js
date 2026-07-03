const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { ServiceTransaction, NetworkLog, Ticket, Alert, User } = require('../models');
const { protect } = require('../middleware/auth');

/**
 * @route   GET /api/dashboard/stats
 * @desc    Retrieves high-level summary counters and overview lists for the NOC Dashboard
 * @access  Private
 */
router.get('/stats', protect, async (req, res, next) => {
  try {
    // 1. Calculate Billing Metrics
    const totalRevenue = await ServiceTransaction.sum('amount', {
      where: { paymentStatus: 'Paid' }
    }) || 0;

    const totalTransactions = await ServiceTransaction.count();

    // 2. Network Telemetry Summary (last 1 hour average)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const networkStats = await NetworkLog.findAll({
      attributes: [
        [NetworkLog.sequelize.fn('AVG', NetworkLog.sequelize.col('bandwidth')), 'avgBandwidth'],
        [NetworkLog.sequelize.fn('AVG', NetworkLog.sequelize.col('latency')), 'avgLatency'],
        [NetworkLog.sequelize.fn('AVG', NetworkLog.sequelize.col('packet_loss')), 'avgPacketLoss']
      ],
      where: {
        timestamp: { [Op.gte]: oneHourAgo }
      },
      raw: true
    });
    const netStats = networkStats[0] || {};

    // 3. System Alerts & Active Warnings Count
    const activeAlerts = await Alert.count({ where: { status: 'Active' } });

    // 4. Ticket Helpdesk Queue Count
    const openTickets = await Ticket.count({ where: { status: { [Op.in]: ['Open', 'In Progress'] } } });

    // 5. Recent Lists for Dashboard Panels
    const recentTransactions = await ServiceTransaction.findAll({
      limit: 5,
      order: [['transactionDate', 'DESC']]
    });

    const recentTickets = await Ticket.findAll({
      where: { status: { [Op.in]: ['Open', 'In Progress'] } },
      limit: 5,
      order: [['id', 'DESC']],
      include: [
        {
          model: User,
          as: 'assignedStaff',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    const recentAlerts = await Alert.findAll({
      where: { status: 'Active' },
      limit: 5,
      order: [['timestamp', 'DESC']]
    });

    res.json({
      success: true,
      stats: {
        totalRevenue: parseFloat(Number(totalRevenue).toFixed(2)),
        totalTransactions,
        network: {
          avgBandwidth: netStats.avgBandwidth ? parseFloat(Number(netStats.avgBandwidth).toFixed(2)) : 0,
          avgLatency: netStats.avgLatency ? parseFloat(Number(netStats.avgLatency).toFixed(1)) : 0,
          avgPacketLoss: netStats.avgPacketLoss ? parseFloat(Number(netStats.avgPacketLoss).toFixed(3)) : 0
        },
        activeAlerts,
        openTickets,
        lists: {
          recentTransactions,
          recentTickets,
          recentAlerts
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
