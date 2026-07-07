const express = require('express');
const router = express.Router();
const { NetworkLog, sequelize } = require('../models');
const { protect } = require('../middleware/auth');
const { Op } = require('sequelize');

/**
 * @route   GET /api/network/nodes
 * @desc    Retrieves the latest network status for each unique device node
 * @access  Private
 */
router.get('/nodes', protect, async (req, res, next) => {
  try {
    // We want to get the most recent log for each deviceId
    // In PostgreSQL, we can use DISTINCT ON or raw query with ROW_NUMBER()
    // For standard Sequelize compatibility, we can query raw or use max timestamp per device
    
    // Fallback standard SQL approach for cross-compatibility (SQLite/Postgres)
    const [results, metadata] = await sequelize.query(`
      SELECT t1.*
      FROM network_logs t1
      INNER JOIN (
          SELECT device_id, MAX(timestamp) as max_time
          FROM network_logs
          GROUP BY device_id
      ) t2 ON t1.device_id = t2.device_id AND t1.timestamp = t2.max_time
    `);

    // Map to a friendlier format for the frontend
    const nodes = results.map(log => ({
      id: log.device_id,
      name: log.device_id, // e.g., 'NODE-01'
      location: log.location,
      status: log.status, // 'Normal', 'Congested', 'Down'
      latency: log.latency,
      packetLoss: log.packet_loss,
      bandwidth: log.bandwidth,
      lastUpdated: log.timestamp
    }));

    res.json({
      success: true,
      count: nodes.length,
      nodes
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
