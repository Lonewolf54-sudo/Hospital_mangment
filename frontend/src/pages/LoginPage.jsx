import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import { authService } from '../services/api';
import { getRouteByRole, storeSession } from '../utils/auth';
import JsonViewer from '../components/JsonViewer';
import Toast from '../components/Toast';

function LoginPage() {
  const navigate = useNavigate();
  const [loginForm, setLoginForm] = useState({
    email: 'admin@hospital.com',
    password: 'Password@123'
  });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: 'male'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [responseData, setResponseData] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const validateRegisterForm = () => {
    const nextErrors = {};

    if (!registerForm.name.trim()) nextErrors.name = 'Name is required';
    if (!registerForm.email.trim()) nextErrors.email = 'Email is required';
    if (!registerForm.password.trim()) nextErrors.password = 'Password is required';
    if (!registerForm.age || Number(registerForm.age) <= 0) nextErrors.age = 'Valid age is required';

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLoginChange = (event) => {
    setLoginForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value
    }));
  };

  const handleRegisterChange = (event) => {
    setRegisterForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.login(loginForm);
      const { token, user } = response.data.data;
      storeSession(token, user);
      setResponseData(response.data);
      setSuccess('Login successful');
      navigate(getRouteByRole(user.role));
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Login failed');
      setResponseData(apiError.response?.data || null);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (!validateRegisterForm()) {
      setError('Please fix the registration form errors');
      setSuccess('');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.register({
        ...registerForm,
        age: Number(registerForm.age)
      });
      setResponseData(response.data);
      setSuccess('Registration successful. Patient account created and logged in response returned.');
      setRegisterForm({
        name: '',
        email: '',
        password: '',
        age: '',
        gender: 'male'
      });
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Registration failed');
      setResponseData(apiError.response?.data || null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden rounded-[32px] bg-white shadow-2xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative overflow-hidden bg-slate-950 px-8 py-10 text-white sm:px-12 lg:px-14">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.35),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.16),_transparent_22%)]" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm backdrop-blur">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-medical-500 font-bold">HM</span>
                <span>HospitalOS</span>
              </div>

              <div className="mt-14 max-w-xl">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-medical-300">Modern Healthcare Workspace</p>
                <h1 className="mt-5 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                  Professional hospital operations, designed for clarity.
                </h1>
                <p className="mt-5 text-base leading-7 text-slate-300">
                  Test authentication, appointments, prescriptions, billing, and analytics from a clean SaaS-style
                  interface built for real hospital workflows.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ['3 Roles', 'Patient, doctor, and admin experiences'],
                ['Live API', 'Every view is connected to your backend'],
                ['Readable UI', 'Clear hierarchy, status states, and debug output']
              ].map(([title, copy]) => (
                <div key={title} className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-lg font-semibold">{title}</p>
                  <p className="mt-2 text-sm text-slate-300">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-slate-50 px-5 py-8 sm:px-8 lg:px-10">
          <div className="mx-auto flex max-w-2xl flex-col gap-6">
            <Toast variant={error ? 'error' : 'success'} message={error || success} />

            <Card
              title="Sign in"
              subtitle="Use a seeded account to verify role-based access and dashboard routing."
            >
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Email" name="email" type="email" value={loginForm.email} onChange={handleLoginChange} />
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                />
                <Button type="submit" loading={loading} className="w-full justify-center">
                  Login to Dashboard
                </Button>
              </form>
            </Card>

            <Card
              title="Create patient account"
              subtitle="Register a new patient profile and verify the registration API without leaving the page."
            >
              <form onSubmit={handleRegister} className="grid gap-4 md:grid-cols-2">
                <Input
                  label="Full name"
                  name="name"
                  value={registerForm.name}
                  onChange={handleRegisterChange}
                  error={formErrors.name}
                />
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={registerForm.email}
                  onChange={handleRegisterChange}
                  error={formErrors.email}
                />
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  value={registerForm.password}
                  onChange={handleRegisterChange}
                  error={formErrors.password}
                />
                <Input
                  label="Age"
                  name="age"
                  type="number"
                  value={registerForm.age}
                  onChange={handleRegisterChange}
                  error={formErrors.age}
                />
                <Input label="Gender" name="gender" as="select" value={registerForm.gender} onChange={handleRegisterChange}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Input>
                <div className="md:col-span-2">
                  <Button type="submit" variant="secondary" loading={loading} className="w-full justify-center">
                    Register Patient
                  </Button>
                </div>
              </form>
            </Card>

            <JsonViewer title="Latest API Response" data={responseData || { info: 'No response yet' }} />
          </div>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
