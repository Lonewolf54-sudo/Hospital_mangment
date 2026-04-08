require('dotenv').config();

const bcrypt = require('bcrypt');

const sequelize = require('../config/database');
const {
  Hospital,
  User,
  Doctor,
  Patient
} = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const password = await bcrypt.hash('Password@123', 10);

    const hospitals = [
      { name: 'City General Hospital', location: 'Downtown' },
      { name: 'Sunrise Medical Center', location: 'East Side' },
      { name: 'Green Valley Hospital', location: 'West End' }
    ];

    for (const hospitalData of hospitals) {
      await Hospital.findOrCreate({
        where: { name: hospitalData.name },
        defaults: hospitalData
      });
    }

    await User.findOrCreate({
      where: { email: 'admin@hospital.com' },
      defaults: {
        name: 'System Admin',
        email: 'admin@hospital.com',
        password,
        role: 'admin'
      }
    });

    await User.findOrCreate({
  where: { email: 'admin2@hospital.com' },
  defaults: {
    name: 'Second Admin',
    email: 'admin2@hospital.com',
    password,
    role: 'admin'
  }
});

    const doctorSeeds = [
      {
        name: 'Dr. Alice Brown',
        email: 'alice.brown@hospital.com',
        specialization: 'Cardiology',
        hospitalName: 'City General Hospital',
        consultationFee: 1500
      },
      {
        name: 'Dr. David Wilson',
        email: 'david.wilson@hospital.com',
        specialization: 'Neurology',
        hospitalName: 'Sunrise Medical Center',
        consultationFee: 1800
      },
      {
        name: 'Dr. Emily Carter',
        email: 'emily.carter@hospital.com',
        specialization: 'Orthopedics',
        hospitalName: 'Green Valley Hospital',
        consultationFee: 1400
      }
    ];

    for (const doctorSeed of doctorSeeds) {
      const [user] = await User.findOrCreate({
        where: { email: doctorSeed.email },
        defaults: {
          name: doctorSeed.name,
          email: doctorSeed.email,
          password,
          role: 'doctor'
        }
      });

      const hospital = await Hospital.findOne({
        where: { name: doctorSeed.hospitalName }
      });

      await Doctor.findOrCreate({
        where: { userId: user.id },
        defaults: {
          userId: user.id,
          hospitalId: hospital.id,
          specialization: doctorSeed.specialization,
          consultationFee: doctorSeed.consultationFee
        }
      });
    }

    const patientSeeds = [
      {
        name: 'John Patient',
        email: 'john.patient@example.com',
        age: 34,
        gender: 'male'
      },
      {
        name: 'Sarah Patient',
        email: 'sarah.patient@example.com',
        age: 29,
        gender: 'female'
      }
    ];

    for (const patientSeed of patientSeeds) {
      const [user] = await User.findOrCreate({
        where: { email: patientSeed.email },
        defaults: {
          name: patientSeed.name,
          email: patientSeed.email,
          password,
          role: 'patient'
        }
      });

      await Patient.findOrCreate({
        where: { userId: user.id },
        defaults: {
          userId: user.id,
          age: patientSeed.age,
          gender: patientSeed.gender
        }
      });
    }

    console.log('Seed completed successfully');
    console.log('Admin login: admin@hospital.com / Password@123');
    console.log('Doctor login: alice.brown@hospital.com / Password@123');
    console.log('Patient login: john.patient@example.com / Password@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seed();
