const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ticket = sequelize.define('Ticket', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ticketCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'ticket_code'
  },
  customerName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'customer_name'
  },
  customerPhone: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'customer_phone'
  },
  issueType: {
    type: DataTypes.ENUM('Mất kết nối', 'Mạng chậm', 'Lỗi cấu hình', 'Hỏng thiết bị', 'Khác'),
    allowNull: false,
    defaultValue: 'Khác',
    field: 'issue_type'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  severity: {
    type: DataTypes.ENUM('Critical', 'High', 'Medium', 'Low'),
    defaultValue: 'Low',
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('Open', 'In Progress', 'Resolved'),
    defaultValue: 'Open',
    allowNull: false
  },
  assignedStaffId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'assigned_staff_id'
  },
  resolvedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'resolved_at'
  }
}, {
  tableName: 'tickets'
});

module.exports = Ticket;
