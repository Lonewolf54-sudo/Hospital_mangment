const bcrypt = require('bcrypt');

const asyncHandler = require('../middleware/asyncHandler');
const generateToken = require('../utils/generateToken');
const { User, Patient, Doctor, Hospital } = require('../models');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, age, gender } = req.body;

  if (!name || !email || !password || !age || !gender) {
    return res.status(400).json({
      success: false,
      message: 'name, email, password, age, and gender are required'
    });
  }

  const existingUser = await User.findOne({ where: { email } });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'Email already registered'
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'patient'
  });

  const patient = await Patient.create({
    userId: user.id,
    age,
    gender
  });

  const token = generateToken(user);

  return res.status(201).json({
    success: true,
    message: 'Patient registered successfully',
    data: {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        dashboard: 'Patient Dashboard',
        patientId: patient.id
      }
    }
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'email and password are required'
    });
  }

  const user = await User.findOne({
    where: { email },
    include: [
      {
        model: Patient,
        as: 'patientProfile'
      },
      {
        model: Doctor,
        as: 'doctorProfile',
        include: [{ model: Hospital, as: 'hospital' }]
      }
    ]
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  const token = generateToken(user);
  const dashboardByRole = {
    patient: 'Patient Dashboard',
    doctor: 'Doctor Dashboard',
    admin: 'Admin Dashboard'
  };

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        dashboard: dashboardByRole[user.role],
        patientId: user.patientProfile ? user.patientProfile.id : null,
        doctorId: user.doctorProfile ? user.doctorProfile.id : null,
        hospital: user.doctorProfile ? user.doctorProfile.hospital : null
      }
    }
  });
});

module.exports = {
  register,
  login
};
