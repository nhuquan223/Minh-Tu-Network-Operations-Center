const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'user_id'
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false
  },
  resourceName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'resource_name'
  },
  resourceId: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'resource_id'
  },
  details: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false // Audit logs usually only need createdAt
});

module.exports = AuditLog;
