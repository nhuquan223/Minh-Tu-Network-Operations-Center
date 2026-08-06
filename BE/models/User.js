const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { encrypt, decrypt } = require('../utils/crypto');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'password_hash'
  },
  avatar: {
    type: DataTypes.STRING,
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('Admin', 'Manager', 'Staff'),
    defaultValue: 'Staff',
    allowNull: false
  },
  code: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  department: {
    type: DataTypes.STRING,
    allowNull: true
  },
  // Encrypted phone number field using getters and setters
  phone: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('phone');
      return rawValue ? decrypt(rawValue) : null;
    },
    set(value) {
      this.setDataValue('phone', value ? encrypt(value) : null);
    }
  },
  // Encrypted personal email field using getters and setters
  personalEmail: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'personal_email',
    get() {
      const rawValue = this.getDataValue('personalEmail');
      return rawValue ? decrypt(rawValue) : null;
    },
    set(value) {
      this.setDataValue('personalEmail', value ? encrypt(value) : null);
    }
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: 'is_active'
  },
  lastActiveAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_active_at'
  }
}, {
  tableName: 'users',
  timestamps: true,
  paranoid: true // Enables soft deletes via deletedAt
});

module.exports = User;
