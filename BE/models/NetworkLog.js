const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NetworkLog = sequelize.define('NetworkLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  deviceId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'device_id'
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  bandwidth: {
    type: DataTypes.FLOAT, // Gbps utilization rate
    allowNull: false
  },
  latency: {
    type: DataTypes.FLOAT, // ms latency
    allowNull: false
  },
  packetLoss: {
    type: DataTypes.FLOAT, // % packet loss rate (e.g., 0.05 for 0.05%)
    allowNull: false,
    field: 'packet_loss'
  },
  status: {
    type: DataTypes.ENUM('Normal', 'Congested', 'Down'),
    defaultValue: 'Normal',
    allowNull: false
  },
  timestamp: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'network_logs',
  timestamps: false // We use our own timestamp column exclusively
});

module.exports = NetworkLog;
