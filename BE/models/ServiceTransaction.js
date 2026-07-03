const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ServiceTransaction = sequelize.define('ServiceTransaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  transactionCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'transaction_code'
  },
  customerName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'customer_name'
  },
  serviceType: {
    type: DataTypes.ENUM('FTTH Fiber', '4G Mobile', 'Leased Line', 'VoIP', 'IPTV'),
    allowNull: false,
    field: 'service_type'
  },
  amount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  paymentStatus: {
    type: DataTypes.ENUM('Paid', 'Unpaid', 'Refunded'),
    defaultValue: 'Paid',
    allowNull: false,
    field: 'payment_status'
  },
  transactionDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'transaction_date'
  }
}, {
  tableName: 'service_transactions'
});

module.exports = ServiceTransaction;
