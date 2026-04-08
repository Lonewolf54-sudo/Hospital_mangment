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

const getDoctorProfile = async (userId) => Doctor.findOne({ where: { userId } });

const getAppointments = asyncHandler(async (req, res) => {
  const doctor = await getDoctorProfile(req.user.id);

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor profile not found'
    });
  }

  const appointments = await Appointment.findAll({
    where: { doctorId: doctor.id },
    include: [
      {
        model: Patient,
        as: 'patient',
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
    message: 'Doctor appointments fetched successfully',
    data: appointments
  });
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  if (!['accepted', 'rejected', 'completed'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'status must be accepted, rejected, or completed'
    });
  }

  const doctor = await getDoctorProfile(req.user.id);

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor profile not found'
    });
  }

  const appointment = await Appointment.findOne({
    where: { id, doctorId: doctor.id },
    include: [
      { model: Hospital, as: 'hospital', attributes: ['name', 'location'] },
      {
        model: Patient,
        as: 'patient',
        include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
      }
    ]
  });

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found'
    });
  }

  if (status === 'completed' && appointment.status !== 'accepted') {
    return res.status(400).json({
      success: false,
      message: 'Only accepted appointments can be marked completed'
    });
  }

  appointment.status = status;
  await appointment.save();

  let generatedBill = null;

  if (status === 'completed') {
    const existingBill = await Bill.findOne({ where: { appointmentId: appointment.id } });

    if (!existingBill) {
      generatedBill = await Bill.create({
        patientId: appointment.patientId,
        appointmentId: appointment.id,
        amount: doctor.consultationFee,
        status: 'unpaid'
      });
    }
  }

  res.status(200).json({
    success: true,
    message: 'Appointment status updated successfully',
    data: {
      appointment,
      bill: generatedBill
    }
  });
});

const addPrescription = asyncHandler(async (req, res) => {
  const { appointmentId, medicines, notes } = req.body;

  if (!appointmentId || !medicines) {
    return res.status(400).json({
      success: false,
      message: 'appointmentId and medicines are required'
    });
  }

  const doctor = await getDoctorProfile(req.user.id);

  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor profile not found'
    });
  }

  const appointment = await Appointment.findOne({
    where: {
      id: appointmentId,
      doctorId: doctor.id,
      status: 'completed'
    }
  });

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Completed appointment not found for this doctor'
    });
  }

  const existingPrescription = await Prescription.findOne({
    where: { appointmentId }
  });

  if (existingPrescription) {
    return res.status(409).json({
      success: false,
      message: 'Prescription already exists for this appointment'
    });
  }

  const prescription = await Prescription.create({
    appointmentId,
    doctorId: doctor.id,
    medicines,
    notes
  });

  res.status(201).json({
    success: true,
    message: 'Prescription added successfully',
    data: prescription
  });
});

module.exports = {
  getAppointments,
  updateAppointmentStatus,
  addPrescription
};
