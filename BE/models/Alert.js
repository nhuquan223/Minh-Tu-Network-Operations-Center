const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Alert = sequelize.define('Alert', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  alertType: {
    type: DataTypes.ENUM('Latency Outlier', 'High Outages', 'Link Down', 'Bandwidth Drop'),
    allowNull: false,
    field: 'alert_type'
  },
  severity: {
    type: DataTypes.ENUM('Critical', 'Warning', 'Info'),
    defaultValue: 'Warning',
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('Active', 'Cleared'),
    defaultValue: 'Active',
    allowNull: false
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  deviceId: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'device_id'
  }
}, {
  tableName: 'alerts',
  timestamps: false
});

module.exports = Alert;
