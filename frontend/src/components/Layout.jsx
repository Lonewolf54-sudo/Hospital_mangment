import { useLocation, useNavigate } from 'react-router-dom';
import Button from './Button';
import { clearSession, getStoredUser } from '../utils/auth';

const navByRole = {
  patient: [
    { label: 'Overview', value: 'overview' },
    { label: 'Book Appointment', value: 'book' },
    { label: 'Appointments', value: 'appointments' },
    { label: 'Prescriptions', value: 'prescriptions' },
    { label: 'Bills', value: 'bills' }
  ],
  doctor: [
    { label: 'Appointments', value: 'appointments' },
    { label: 'Prescriptions', value: 'prescriptions' },
    { label: 'API Debug', value: 'debug' }
  ],
  admin: [
    { label: 'Overview', value: 'overview' },
    { label: 'Doctors', value: 'doctors' },
    { label: 'Patients', value: 'patients' },
    { label: 'Appointments', value: 'appointments' },
    { label: 'Revenue', value: 'revenue' }
  ]
};

function Layout({ title, subtitle, activeSection, onSectionChange, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();
  const navItems = navByRole[user?.role] || [];

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  const handleSectionClick = (section) => {
    onSectionChange?.(section);

    if (typeof document !== 'undefined') {
      const element = document.getElementById(section);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col lg:flex-row">
        <aside className="border-b border-slate-200/70 bg-white/80 px-5 py-6 backdrop-blur lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-medical-500 text-lg font-bold text-white shadow-soft">
              HM
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-medical-600">Healthcare Suite</p>
              <h2 className="text-lg font-bold">HospitalOS</h2>
            </div>
          </div>

          <div className="mt-8 rounded-3xl bg-slate-900 p-5 text-white shadow-soft">
            <p className="text-sm text-white/70">Signed in</p>
            <p className="mt-2 text-lg font-semibold">{user?.name || 'Unknown User'}</p>
            <p className="text-sm capitalize text-white/70">{user?.role || 'guest'}</p>
          </div>

          <nav className="mt-8 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => handleSectionClick(item.value)}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeSection === item.value
                    ? 'bg-medical-500 text-white shadow'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-xs uppercase tracking-wider opacity-70">{location.pathname.replace('/', '')}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex-1 px-4 py-4 sm:px-6 lg:px-8">
          <header className="mb-6 flex flex-col gap-4 rounded-[28px] border border-white/70 bg-white/80 px-6 py-5 shadow-soft backdrop-blur md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-medium text-medical-600">Hospital Management Platform</p>
              <h1 className="mt-1 text-3xl font-bold">{title}</h1>
              {subtitle && <p className="mt-2 max-w-2xl text-sm text-slate-500">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right sm:block">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Workspace</p>
                <p className="mt-1 text-sm font-medium text-slate-700">Live API Verification</p>
              </div>
              <Button variant="secondary" onClick={handleLogout}>Logout</Button>
            </div>
          </header>

          <main className="space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

export default Layout;
