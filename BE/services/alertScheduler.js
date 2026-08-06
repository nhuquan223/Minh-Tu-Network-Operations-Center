const cron = require('node-cron');
const { Op } = require('sequelize');
const { NetworkLog, Ticket, Alert } = require('../models');
const { sendEmail, sendSMS } = require('./notifier');

/**
 * Initializes and schedules background cron tasks.
 */
const startScheduler = () => {
  console.log('[Scheduler] Đang khởi động tiến trình chạy ẩn node-cron...');

  // TASK 1: Telemetry Anomaly Scanning - Runs every minute
  cron.schedule('*/1 * * * *', async () => {
    try {
      // console.log('[Scheduler] Đang quét hệ thống tìm bất thường mạng...');
      
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

      // 1. Scan Network Telemetry Metrics
      const recentLogs = await NetworkLog.findAll({
        where: {
          timestamp: {
            [Op.gte]: fiveMinutesAgo
          }
        }
      });

      if (recentLogs.length > 0) {
        const sumLatency = recentLogs.reduce((sum, log) => sum + log.latency, 0);
        const avgLatency = sumLatency / recentLogs.length;

        const sumPacketLoss = recentLogs.reduce((sum, log) => sum + log.packetLoss, 0);
        const avgPacketLoss = sumPacketLoss / recentLogs.length;

        // Latency Warning Threshold: 50ms
        if (avgLatency > 50) {
          const activeAlert = await Alert.findOne({
            where: { alertType: 'Latency Outlier', status: 'Active' }
          });
          if (!activeAlert) {
            await Alert.create({
              alertType: 'Latency Outlier',
              severity: 'Warning',
              description: `Độ trễ trung bình trạm tăng cao bất thường: ${avgLatency.toFixed(1)}ms trong 5 phút qua.`,
              status: 'Active'
            });
            console.warn(`[Alert Triggered] Latency Outlier! Avg Latency: ${avgLatency.toFixed(1)}ms`);
            await sendSMS('+84999999999', `CẢNH BÁO: Độ trễ mạng tăng cao (${avgLatency.toFixed(1)}ms).`);
          }
        }

        // Packet Loss Warning Threshold: 2%
        if (avgPacketLoss > 2.0) {
          const activeAlert = await Alert.findOne({
            where: { alertType: 'Link Down', status: 'Active' }
          });
          if (!activeAlert) {
            await Alert.create({
              alertType: 'Link Down',
              severity: 'Critical',
              description: `Tỉ lệ mất gói tin (Packet Loss) tăng đột biến: ${avgPacketLoss.toFixed(2)}% trong 5 phút qua. Có thể đứt cáp hoặc sự cố cổng.`,
              status: 'Active'
            });
            console.error(`[Alert Triggered] Link Down! Avg Packet Loss: ${avgPacketLoss.toFixed(2)}%`);
            await sendEmail('noc-team@minhtutelecom.vn', 'CẢNH BÁO KHẨN CẤP: Link Down', `Hệ thống phát hiện Packet Loss tăng đột biến: ${avgPacketLoss.toFixed(2)}%. Khả năng đứt cáp.`);
            await sendSMS('+84999999999', `CẢNH BÁO: Packet Loss tăng vọt (${avgPacketLoss.toFixed(2)}%). Xem email chi tiết.`);
          }
        }
      }

      // 2. Scan Helpdesk Tickets
      const criticalOpenTickets = await Ticket.count({
        where: {
          status: 'Open',
          severity: 'Critical'
        }
      });

      // Outages warning if critical ticket queue is backed up
      if (criticalOpenTickets > 3) {
        const activeAlert = await Alert.findOne({
          where: { alertType: 'High Outages', status: 'Active' }
        });
        if (!activeAlert) {
          await Alert.create({
            alertType: 'High Outages',
            severity: 'Critical',
            description: `Hệ thống ghi nhận ${criticalOpenTickets} yêu cầu báo hỏng nghiêm trọng chưa xử lý. Khả năng có sự cố mất mạng diện rộng.`,
            status: 'Active'
          });
          console.error(`[Alert Triggered] High Outages! Critical Open Tickets: ${criticalOpenTickets}`);
          await sendEmail('noc-manager@minhtutelecom.vn', 'BÁO ĐỘNG: Số lượng sự cố nghiêm trọng tăng cao', `Hệ thống ghi nhận ${criticalOpenTickets} ticket Critical chưa xử lý. Hãy phân công ngay.`);
        }
      }

    } catch (error) {
      console.error('[Scheduler Error] Lỗi trong tiến trình quét cảnh báo:', error.message);
    }
  });

  // TASK 2: NetworkLog Data Retention Cleanup - Runs daily at midnight (00:00)
  cron.schedule('0 0 * * *', async () => {
    try {
      console.log('[Retention Job] Bắt đầu dọn dẹp dữ liệu telemetry cũ...');
      
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const deletedLogsCount = await NetworkLog.destroy({
        where: {
          timestamp: {
            [Op.lt]: thirtyDaysAgo
          }
        }
      });

      console.log(`[Retention Job] Hoàn thành dọn dẹp. Đã xóa ${deletedLogsCount} bản ghi NetworkLog cũ hơn 30 ngày.`);
    } catch (error) {
      console.error('[Retention Job Error] Lỗi dọn dẹp dữ liệu NetworkLog:', error.message);
    }
  });
};

module.exports = { startScheduler };
