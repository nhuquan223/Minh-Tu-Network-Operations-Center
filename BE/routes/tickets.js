const express = require('express');
const router = express.Router();
const { Ticket, User, AuditLog } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { syncToJira, syncToServiceNow } = require('../services/ticketingIntegration');

/**
 * @route   GET /api/tickets
 * @desc    Retrieves a list of customer tickets. Staff can filter by assignedToMe.
 * @access  Private (Admin, Manager, Staff)
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const { status, severity, assignedToMe } = req.query;
    const whereClause = {};

    if (status) {
      whereClause.status = status;
    }
    if (severity) {
      whereClause.severity = severity;
    }

    if (assignedToMe === 'true') {
      whereClause.assignedStaffId = req.user.id;
    }

    const tickets = await Ticket.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'assignedStaff',
          attributes: ['id', 'name', 'code', 'department']
        }
      ],
      order: [['id', 'DESC']]
    });

    res.json({
      success: true,
      count: tickets.length,
      tickets
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/tickets
 * @desc    Reports a new network outage/ticket
 * @access  Private (Admin, Manager, Staff)
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const { customerName, customerPhone, issueType, description, severity, assignedStaffId } = req.body;

    if (!customerName || !issueType || !description) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ tên khách hàng, loại sự cố và mô tả lỗi.'
      });
    }

    // Generate random ticket code TK + 8 digits
    const ticketCode = 'TK' + Math.floor(10000000 + Math.random() * 90000000);

    const ticket = await Ticket.create({
      ticketCode,
      customerName,
      customerPhone,
      issueType,
      description,
      severity: severity || 'Low',
      status: 'Open',
      assignedStaffId: assignedStaffId || null
    });

    // Audit Log
    await AuditLog.create({
      userId: req.user.id,
      action: 'CREATE',
      resourceName: 'Ticket',
      resourceId: ticket.id.toString(),
      details: `Tạo phiếu hỗ trợ mới: ${ticketCode}`
    });

    // Mock External Sync
    await syncToJira(ticket);
    await syncToServiceNow(ticket);

    res.status(201).json({
      success: true,
      message: 'Tạo phiếu hỗ trợ/báo hỏng thành công!',
      ticket
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/tickets/:id
 * @desc    Updates a ticket's description, status, or severity
 * @access  Private (Admin, Manager, Staff)
 */
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { status, severity, description } = req.body;

    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phiếu hỗ trợ.'
      });
    }

    if (status !== undefined) {
      ticket.status = status;
      if (status === 'Resolved') {
        ticket.resolvedAt = new Date();
      } else {
        ticket.resolvedAt = null;
      }
    }
    if (severity !== undefined) ticket.severity = severity;
    if (description !== undefined) ticket.description = description;

    await ticket.save();

    // Audit Log
    await AuditLog.create({
      userId: req.user.id,
      action: 'UPDATE',
      resourceName: 'Ticket',
      resourceId: ticket.id.toString(),
      details: `Cập nhật phiếu hỗ trợ. Status: ${ticket.status}`
    });

    // Mock External Sync
    await syncToJira(ticket);
    await syncToServiceNow(ticket);

    res.json({
      success: true,
      message: 'Cập nhật thông tin phiếu hỗ trợ thành công!',
      ticket
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PUT /api/tickets/:id/assign
 * @desc    Assigns a support ticket to a technical staff member
 * @access  Private (Admin, Manager only)
 */
router.put('/:id/assign', protect, authorize('Admin', 'Manager'), async (req, res, next) => {
  try {
    const { assignedStaffId } = req.body;

    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phiếu hỗ trợ.'
      });
    }

    if (assignedStaffId) {
      const staff = await User.findByPk(assignedStaffId);
      if (!staff || staff.role !== 'Staff') {
        return res.status(400).json({
          success: false,
          message: 'Nhân viên được phân công không hợp lệ hoặc không có vai trò Staff.'
        });
      }
    }

    ticket.assignedStaffId = assignedStaffId || null;
    if (ticket.status === 'Open' && assignedStaffId) {
      ticket.status = 'In Progress';
    }
    await ticket.save();

    // Audit Log
    await AuditLog.create({
      userId: req.user.id,
      action: 'ASSIGN',
      resourceName: 'Ticket',
      resourceId: ticket.id.toString(),
      details: `Phân công xử lý phiếu hỗ trợ cho User ID: ${assignedStaffId}`
    });

    // Mock External Sync
    await syncToJira(ticket);

    res.json({
      success: true,
      message: 'Phân công xử lý phiếu hỗ trợ thành công!',
      ticket
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
