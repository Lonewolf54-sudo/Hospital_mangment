const { fn, col } = require('sequelize');

const asyncHandler = require('../middleware/asyncHandler');
const {
  Appointment,
  Bill,
  Doctor,
  Hospital,
  Patient,
  User
} = require('../models');

const getDashboard = asyncHandler(async (req, res) => {
  const [totalRevenueResult, totalAppointments, totalPatients, totalHospitals, totalDoctors, hospitals] = await Promise.all([
    Bill.findOne({
      attributes: [[fn('COALESCE', fn('SUM', col('amount')), 0), 'totalRevenue']],
      raw: true
    }),
    Appointment.count(),
    Patient.count(),
    Hospital.count(),
    Doctor.count(),
    Hospital.findAll({
      include: [
        {
          model: Doctor,
          as: 'doctors',
          include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
        }
      ],
      order: [['name', 'ASC']]
    })
  ]);

  const doctorsPerHospital = hospitals.map((hospital) => ({
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    totalDoctors: hospital.doctors.length
  }));

  res.status(200).json({
    success: true,
    message: 'Admin dashboard fetched successfully',
    data: {
      metrics: {
        totalRevenue: Number(totalRevenueResult.totalRevenue || 0),
        totalAppointments,
        totalPatients,
        totalHospitals,
        totalDoctors
      },
      doctorsPerHospital,
      hospitals
    }
  });
});

const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.findAll({
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      { model: Hospital, as: 'hospital', attributes: ['id', 'name', 'location'] }
    ],
    order: [['hospitalId', 'ASC'], ['specialization', 'ASC']]
  });

  res.status(200).json({
    success: true,
    message: 'Doctors fetched successfully',
    data: doctors
  });
});

const getRevenue = asyncHandler(async (req, res) => {
  const bills = await Bill.findAll({
    include: [
      {
        model: Appointment,
        as: 'appointment',
        include: [
          {
            model: Doctor,
            as: 'doctor',
            include: [
              { model: User, as: 'user', attributes: ['name', 'email'] }
            ]
          },
          {
            model: Hospital,
            as: 'hospital',
            attributes: ['name', 'location']
          }
        ]
      }
    ],
    order: [['created_at', 'DESC']]
  });

  const summary = await Bill.findOne({
    attributes: [
      [fn('COUNT', col('id')), 'totalBills'],
      [fn('COALESCE', fn('SUM', col('amount')), 0), 'totalRevenue']
    ],
    raw: true
  });

  res.status(200).json({
    success: true,
    message: 'Revenue fetched successfully',
    data: {
      summary: {
        totalBills: Number(summary.totalBills || 0),
        totalRevenue: Number(summary.totalRevenue || 0)
      },
      bills
    }
  });
});

const getAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.findAll({
    include: [
      {
        model: Patient,
        as: 'patient',
        include: [
          { model: User, as: 'user', attributes: ['name', 'email'] }
        ]
      },
      {
        model: Doctor,
        as: 'doctor',
        include: [
          { model: User, as: 'user', attributes: ['name', 'email'] }
        ]
      },
      {
        model: Hospital,
        as: 'hospital',
        attributes: ['name', 'location']
      }
    ],
    order: [['date', 'DESC'], ['time', 'DESC']]
  });

  res.status(200).json({
    success: true,
    message: 'All appointments fetched successfully',
    data: appointments
  });
});

const getPatients = asyncHandler(async (req, res) => {
  const patients = await Patient.findAll({
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
    ],
    order: [['id', 'ASC']]
  });

  res.status(200).json({
    success: true,
    message: 'Patients fetched successfully',
    data: patients
  });
});

module.exports = {
  getDashboard,
  getDoctors,
  getRevenue,
  getAppointments,
  getPatients
};
