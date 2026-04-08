const express = require('express');

const {
  getDashboard,
  getDoctors,
  getRevenue,
  getAppointments,
  getPatients
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware, roleMiddleware('admin'));

router.get('/dashboard', getDashboard);
router.get('/doctors', getDoctors);
router.get('/patients', getPatients);
router.get('/revenue', getRevenue);
router.get('/appointments', getAppointments);

module.exports = router;
