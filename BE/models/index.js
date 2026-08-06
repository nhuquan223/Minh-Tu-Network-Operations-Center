const sequelize = require('../config/database');
const User = require('./User');
const ServiceTransaction = require('./ServiceTransaction');
const NetworkLog = require('./NetworkLog');
const Ticket = require('./Ticket');
const Alert = require('./Alert');
const AuditLog = require('./AuditLog');

// User-Ticket association (assigned staff member)
Ticket.belongsTo(User, { as: 'assignedStaff', foreignKey: 'assignedStaffId' });
User.hasMany(Ticket, { as: 'tickets', foreignKey: 'assignedStaffId' });

module.exports = {
  sequelize,
  User,
  ServiceTransaction,
  NetworkLog,
  Ticket,
  Alert,
  AuditLog
};
