const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { ServiceTransaction, NetworkLog, Ticket, Alert } = require('../models');
const { protect } = require('../middleware/auth');

/**
 * Helper to get date boundaries for time periods
 */
const getDateBoundaries = (timePeriod) => {
  const now = new Date();
  let startOfCurrent, endOfCurrent, startOfPrevious, endOfPrevious;

  switch (timePeriod) {
    case 'last_7_days':
      startOfCurrent = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      endOfCurrent = now;
      startOfPrevious = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      endOfPrevious = startOfCurrent;
      break;

    case 'this_year':
      startOfCurrent = new Date(now.getFullYear(), 0, 1);
      endOfCurrent = now;
      startOfPrevious = new Date(now.getFullYear() - 1, 0, 1);
      endOfPrevious = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);
      break;

    case 'last_month':
      startOfCurrent = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endOfCurrent = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      startOfPrevious = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      endOfPrevious = new Date(now.getFullYear(), now.getMonth() - 1, 0, 23, 59, 59);
      break;

    case 'this_month':
    default:
      startOfCurrent = new Date(now.getFullYear(), now.getMonth(), 1);
      endOfCurrent = now;
      startOfPrevious = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endOfPrevious = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      break;
  }

  return { startOfCurrent, endOfCurrent, startOfPrevious, endOfPrevious };
};

/**
 * @route   GET /api/analytics/revenue
 * @desc    Get aggregated billing statistics, growth comparisons, and breakdown by service type
 * @access  Private
 */
router.get('/revenue', protect, async (req, res, next) => {
  try {
    const { time } = req.query;
    const { startOfCurrent, endOfCurrent, startOfPrevious, endOfPrevious } = getDateBoundaries(time);

    // 1. Calculate Current Period Revenue
    const currentRevenue = await ServiceTransaction.sum('amount', {
      where: {
        paymentStatus: 'Paid',
        transactionDate: { [Op.between]: [startOfCurrent, endOfCurrent] }
      }
    }) || 0;

    // 2. Calculate Previous Period Revenue (for Growth comparison)
    const previousRevenue = await ServiceTransaction.sum('amount', {
      where: {
        paymentStatus: 'Paid',
        transactionDate: { [Op.between]: [startOfPrevious, endOfPrevious] }
      }
    }) || 0;

    // Calculate Growth Percentage
    let growthRate = 0;
    if (previousRevenue > 0) {
      growthRate = parseFloat(((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1));
    } else if (currentRevenue > 0) {
      growthRate = 100;
    }

    // 3. Breakdown by Service Type (donut charts)
    const serviceBreakdown = await ServiceTransaction.findAll({
      attributes: [
        'serviceType',
        [sequelize.fn('SUM', sequelize.col('amount')), 'totalAmount']
      ],
      where: {
        paymentStatus: 'Paid',
        transactionDate: { [Op.between]: [startOfCurrent, endOfCurrent] }
      },
      group: ['serviceType'],
      raw: true
    });

    const formattedBreakdown = serviceBreakdown.map(item => ({
      serviceType: item.serviceType,
      value: parseFloat(Number(item.totalAmount).toFixed(2))
    }));

    res.json({
      success: true,
      timePeriod: time || 'this_month',
      metrics: {
        currentRevenue: parseFloat(Number(currentRevenue).toFixed(2)),
        previousRevenue: parseFloat(Number(previousRevenue).toFixed(2)),
        growthPercentage: growthRate,
        breakdown: formattedBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/analytics/trends
 * @desc    Get historical datasets for drawing charts (revenue & traffic averages over the last 30 days)
 * @access  Private
 */
router.get('/trends', protect, async (req, res, next) => {
  try {
    const last30Days = [];
    const now = new Date();

    // Loop to build a list of date ranges for the last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      d.setHours(0, 0, 0, 0);
      last30Days.push(d);
    }

    const trendPoints = [];

    // Aggregate trends for each day
    for (const date of last30Days) {
      const startOfDay = new Date(date);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      // 1. Get daily total revenue
      const dailyRevenue = await ServiceTransaction.sum('amount', {
        where: {
          paymentStatus: 'Paid',
          transactionDate: { [Op.between]: [startOfDay, endOfDay] }
        }
      }) || 0;

      // 2. Get daily network telemetry averages
      const networkStats = await NetworkLog.findAll({
        attributes: [
          [sequelize.fn('AVG', sequelize.col('bandwidth')), 'avgBandwidth'],
          [sequelize.fn('AVG', sequelize.col('latency')), 'avgLatency'],
          [sequelize.fn('AVG', sequelize.col('packet_loss')), 'avgPacketLoss']
        ],
        where: {
          timestamp: { [Op.between]: [startOfDay, endOfDay] }
        },
        raw: true
      });

      const stats = networkStats[0] || {};

      const formattedDate = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;

      trendPoints.push({
        date: formattedDate,
        revenue: parseFloat(Number(dailyRevenue).toFixed(2)),
        bandwidth: stats.avgBandwidth ? parseFloat(Number(stats.avgBandwidth).toFixed(1)) : 0,
        latency: stats.avgLatency ? parseFloat(Number(stats.avgLatency).toFixed(1)) : 0,
        packetLoss: stats.avgPacketLoss ? parseFloat(Number(stats.avgPacketLoss).toFixed(3)) : 0
      });
    }

    res.json({
      success: true,
      trends: trendPoints
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/analytics/network
 * @desc    Get real-time general network health telemetry summary
 * @access  Private
 */
router.get('/network', protect, async (req, res, next) => {
  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const stats = await NetworkLog.findAll({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('bandwidth')), 'avgBandwidth'],
        [sequelize.fn('AVG', sequelize.col('latency')), 'avgLatency'],
        [sequelize.fn('AVG', sequelize.col('packet_loss')), 'avgPacketLoss']
      ],
      where: {
        timestamp: { [Op.gte]: oneHourAgo }
      },
      raw: true
    });

    const netStats = stats[0] || {};

    const activeAlertsCount = await Alert.count({
      where: { status: 'Active' }
    });

    res.json({
      success: true,
      summary: {
        bandwidthUtilizationGbps: netStats.avgBandwidth ? parseFloat(Number(netStats.avgBandwidth).toFixed(2)) : 0,
        latencyMs: netStats.avgLatency ? parseFloat(Number(netStats.avgLatency).toFixed(1)) : 0,
        packetLossPercentage: netStats.avgPacketLoss ? parseFloat(Number(netStats.avgPacketLoss).toFixed(3)) : 0,
        activeAlerts: activeAlertsCount
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/analytics/tickets
 * @desc    Get counts of tickets by status/severity and helpdesk resolution rates
 * @access  Private
 */
router.get('/tickets', protect, async (req, res, next) => {
  try {
    // 1. Ticket status counts
    const openCount = await Ticket.count({ where: { status: 'Open' } });
    const inProgressCount = await Ticket.count({ where: { status: 'In Progress' } });
    const resolvedCount = await Ticket.count({ where: { status: 'Resolved' } });
    const totalCount = openCount + inProgressCount + resolvedCount;

    // 2. Ticket severity counts
    const criticalCount = await Ticket.count({ where: { severity: 'Critical' } });
    const highCount = await Ticket.count({ where: { severity: 'High' } });
    const mediumCount = await Ticket.count({ where: { severity: 'Medium' } });
    const lowCount = await Ticket.count({ where: { severity: 'Low' } });

    // Calculate Resolution Rate
    const resolutionRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

    res.json({
      success: true,
      stats: {
        statusBreakdown: {
          open: openCount,
          inProgress: inProgressCount,
          resolved: resolvedCount,
          total: totalCount
        },
        severityBreakdown: {
          critical: criticalCount,
          high: highCount,
          medium: mediumCount,
          low: lowCount
        },
        resolutionRatePercentage: resolutionRate
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
