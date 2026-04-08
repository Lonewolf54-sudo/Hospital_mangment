const express = require('express');

const {
  getAppointments,
  updateAppointmentStatus,
  addPrescription
} = require('../controllers/doctorController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('doctor'));

router.get('/appointments', getAppointments);
router.put('/appointment/:id/status', updateAppointmentStatus);
router.post('/prescription', addPrescription);

module.exports = router;
