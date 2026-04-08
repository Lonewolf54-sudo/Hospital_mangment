import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data || '');
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.url, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const authService = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload)
};

export const patientService = {
  getDashboard: () => api.get('/patient/dashboard'),
  bookAppointment: (payload) => api.post('/patient/book-appointment', payload),
  getAppointments: () => api.get('/patient/appointments'),
  getPrescriptions: () => api.get('/patient/prescriptions'),
  getBills: () => api.get('/patient/bills')
};

export const doctorService = {
  getAppointments: () => api.get('/doctor/appointments'),
  updateAppointmentStatus: (appointmentId, payload) => api.put(`/doctor/appointment/${appointmentId}/status`, payload),
  addPrescription: (payload) => api.post('/doctor/prescription', payload)
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getDoctors: () => api.get('/admin/doctors'),
  getPatients: () => api.get('/admin/patients'),
  getRevenue: () => api.get('/admin/revenue'),
  getAppointments: () => api.get('/admin/appointments')
};

export default api;
