const express = require('express');

const {
  getDashboard,
  bookAppointment,
  getAppointments,
  getPrescriptions,
  getBills
} = require('../controllers/patientController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('patient'));

router.get('/dashboard', getDashboard);
router.post('/book-appointment', bookAppointment);
router.get('/appointments', getAppointments);
router.get('/prescriptions', getPrescriptions);
router.get('/bills', getBills);

module.exports = router;
