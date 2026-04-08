import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AdminPage from './pages/AdminPage';
import DoctorPage from './pages/DoctorPage';
import LoginPage from './pages/LoginPage';
import PatientPage from './pages/PatientPage';
import { getRouteByRole, getStoredUser } from './utils/auth';

function HomeRedirect() {
  const user = getStoredUser();

  if (!user) {
    return <LoginPage />;
  }

  return <Navigate to={getRouteByRole(user.role)} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route
          path="/patient"
          element={(
            <ProtectedRoute allowedRole="patient">
              <PatientPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/doctor"
          element={(
            <ProtectedRoute allowedRole="doctor">
              <DoctorPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/admin"
          element={(
            <ProtectedRoute allowedRole="admin">
              <AdminPage />
            </ProtectedRoute>
          )}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
