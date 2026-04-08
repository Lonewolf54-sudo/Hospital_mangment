const sequelize = require('../config/database');
const User = require('./User');
const Hospital = require('./Hospital');
const Doctor = require('./Doctor');
const Patient = require('./Patient');
const Appointment = require('./Appointment');
const Prescription = require('./Prescription');
const Bill = require('./Bill');

User.hasOne(Doctor, { foreignKey: 'userId', as: 'doctorProfile' });
Doctor.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Patient, { foreignKey: 'userId', as: 'patientProfile' });
Patient.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Hospital.hasMany(Doctor, { foreignKey: 'hospitalId', as: 'doctors' });
Doctor.belongsTo(Hospital, { foreignKey: 'hospitalId', as: 'hospital' });

Patient.hasMany(Appointment, { foreignKey: 'patientId', as: 'appointments' });
Appointment.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

Doctor.hasMany(Appointment, { foreignKey: 'doctorId', as: 'appointments' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

Hospital.hasMany(Appointment, { foreignKey: 'hospitalId', as: 'appointments' });
Appointment.belongsTo(Hospital, { foreignKey: 'hospitalId', as: 'hospital' });

Appointment.hasOne(Prescription, { foreignKey: 'appointmentId', as: 'prescription' });
Prescription.belongsTo(Appointment, { foreignKey: 'appointmentId', as: 'appointment' });

Doctor.hasMany(Prescription, { foreignKey: 'doctorId', as: 'prescriptions' });
Prescription.belongsTo(Doctor, { foreignKey: 'doctorId', as: 'doctor' });

Patient.hasMany(Bill, { foreignKey: 'patientId', as: 'bills' });
Bill.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });

Appointment.hasOne(Bill, { foreignKey: 'appointmentId', as: 'bill' });
Bill.belongsTo(Appointment, { foreignKey: 'appointmentId', as: 'appointment' });

module.exports = {
  sequelize,
  User,
  Hospital,
  Doctor,
  Patient,
  Appointment,
  Prescription,
  Bill
};
