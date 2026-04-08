const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Doctor = sequelize.define('Doctor', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    field: 'user_id'
  },
  hospitalId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'hospital_id'
  },
  specialization: {
    type: DataTypes.STRING,
    allowNull: false
  },
  consultationFee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: Number(process.env.DEFAULT_CONSULTATION_FEE) || 1000,
    field: 'consultation_fee'
  }
}, {
  tableName: 'doctors'
});

module.exports = Doctor;
