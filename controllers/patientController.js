const { Op } = require('sequelize');

const asyncHandler = require('../middleware/asyncHandler');
const {
  Appointment,
  Bill,
  Doctor,
  Hospital,
  Patient,
  Prescription,
  User
} = require('../models');

const getPatientProfile = async (userId) => Patient.findOne({ where: { userId } });

const getDashboard = asyncHandler(async (req, res) => {
  const patient = await getPatientProfile(req.user.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient profile not found'
    });
  }

  const [appointmentsCount, prescriptionsCount, billsCount, hospitals, doctors] = await Promise.all([
    Appointment.count({ where: { patientId: patient.id } }),
    Prescription.count({
      include: [
        {
          model: Appointment,
          as: 'appointment',
          where: { patientId: patient.id }
        }
      ]
    }),
    Bill.count({ where: { patientId: patient.id } }),
    Hospital.findAll({ order: [['name', 'ASC']] }),
    Doctor.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Hospital, as: 'hospital', attributes: ['id', 'name', 'location'] }
      ],
      order: [['specialization', 'ASC']]
    })
  ]);

  res.status(200).json({
    success: true,
    message: 'Patient dashboard fetched successfully',
    data: {
      patient: {
        id: patient.id,
        name: req.user.name,
        email: req.user.email,
        age: patient.age,
        gender: patient.gender
      },
      metrics: {
        totalAppointments: appointmentsCount,
        totalPrescriptions: prescriptionsCount,
        totalBills: billsCount
      },
      hospitals,
      doctors
    }
  });
});

const bookAppointment = asyncHandler(async (req, res) => {
  const { hospitalId, specialization, doctorId, date, time } = req.body;

  if (!hospitalId || !specialization || !doctorId || !date || !time) {
    return res.status(400).json({
      success: false,
      message: 'hospitalId, specialization, doctorId, date, and time are required'
    });
  }

  const patient = await getPatientProfile(req.user.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient profile not found'
    });
  }

  const doctor = await Doctor.findOne({
    where: {
      id: doctorId,
      hospitalId,
      specialization
    },
    include: [
      { model: User, as: 'user', attributes: ['name', 'email'] },
      { model: Hospital, as: 'hospital', attributes: ['name', 'location'] }
    ]
  });

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found for the selected hospital and specialization'
    });
  }

  const conflictingAppointment = await Appointment.findOne({
    where: {
      doctorId,
      date,
      time,
      status: {
        [Op.in]: ['pending', 'accepted']
      }
    }
  });

  if (conflictingAppointment) {
    return res.status(409).json({
      success: false,
      message: 'Selected slot is already booked'
    });
  }

  const appointment = await Appointment.create({
    patientId: patient.id,
    doctorId,
    hospitalId,
    date,
    time,
    status: 'pending'
  });

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully',
    data: {
      appointment,
      doctor: {
        id: doctor.id,
        name: doctor.user.name,
        specialization: doctor.specialization,
        hospital: doctor.hospital.name
      }
    }
  });
});

const getAppointments = asyncHandler(async (req, res) => {
  const patient = await getPatientProfile(req.user.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient profile not found'
    });
  }

  const appointments = await Appointment.findAll({
    where: { patientId: patient.id },
    include: [
      {
        model: Doctor,
        as: 'doctor',
        include: [
          { model: User, as: 'user', attributes: ['name', 'email'] },
          { model: Hospital, as: 'hospital', attributes: ['name', 'location'] }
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
    message: 'Appointments fetched successfully',
    data: appointments
  });
});

const getPrescriptions = asyncHandler(async (req, res) => {
  const patient = await getPatientProfile(req.user.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient profile not found'
    });
  }

  const prescriptions = await Prescription.findAll({
    include: [
      {
        model: Appointment,
        as: 'appointment',
        where: { patientId: patient.id },
        include: [
          {
            model: Hospital,
            as: 'hospital',
            attributes: ['name', 'location']
          }
        ]
      },
      {
        model: Doctor,
        as: 'doctor',
        include: [
          { model: User, as: 'user', attributes: ['name', 'email'] }
        ]
      }
    ],
    order: [['created_at', 'DESC']]
  });

  res.status(200).json({
    success: true,
    message: 'Prescriptions fetched successfully',
    data: prescriptions
  });
});

const getBills = asyncHandler(async (req, res) => {
  const patient = await getPatientProfile(req.user.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient profile not found'
    });
  }

  const bills = await Bill.findAll({
    where: { patientId: patient.id },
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

  res.status(200).json({
    success: true,
    message: 'Bills fetched successfully',
    data: bills
  });
});

module.exports = {
  getDashboard,
  bookAppointment,
  getAppointments,
  getPrescriptions,
  getBills
};
