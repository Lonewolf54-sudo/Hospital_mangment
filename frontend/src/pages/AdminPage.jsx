import { useEffect, useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import JsonViewer from '../components/JsonViewer';
import MetricCard from '../components/MetricCard';
import SectionTabs from '../components/SectionTabs';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import { adminService } from '../services/api';

function AdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastResponse, setLastResponse] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [dashboardRes, doctorsRes, patientsRes, appointmentsRes, revenueRes] = await Promise.all([
        adminService.getDashboard(),
        adminService.getDoctors(),
        adminService.getPatients(),
        adminService.getAppointments(),
        adminService.getRevenue()
      ]);

      setDashboard(dashboardRes.data.data);
      setDoctors(doctorsRes.data.data);
      setPatients(patientsRes.data.data);
      setAppointments(appointmentsRes.data.data);
      setRevenue(revenueRes.data.data);
      setLastResponse({
        dashboard: dashboardRes.data,
        doctors: doctorsRes.data,
        patients: patientsRes.data,
        appointments: appointmentsRes.data,
        revenue: revenueRes.data
      });
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Failed to load admin data');
      setLastResponse(apiError.response?.data || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <Layout
      title="Admin Dashboard"
      subtitle="Monitor hospital performance, staffing, appointments, and revenue through one executive overview."
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <Toast variant={error ? 'error' : 'success'} message={error} />
      {loading && !dashboard ? <Spinner label="Loading admin analytics..." /> : null}

      <SectionTabs
        active={activeSection}
        onChange={setActiveSection}
        items={[
          { label: 'Overview', value: 'overview' },
          { label: 'Doctors', value: 'doctors' },
          { label: 'Patients', value: 'patients' },
          { label: 'Appointments', value: 'appointments' },
          { label: 'Revenue', value: 'revenue' },
          { label: 'API Debug', value: 'debug' }
        ]}
      />

      <div id="overview" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Revenue" value={dashboard?.metrics?.totalRevenue ?? 0} helper="Generated from completed visits" />
        <MetricCard label="Total Doctors" value={dashboard?.metrics?.totalDoctors ?? 0} tone="green" helper="Across all hospitals" />
        <MetricCard label="Appointments" value={dashboard?.metrics?.totalAppointments ?? 0} tone="slate" helper="System-wide consultations" />
        <MetricCard label="Patients" value={dashboard?.metrics?.totalPatients ?? 0} helper="Registered patient profiles" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card title="Doctors per hospital" subtitle="A simple visual breakdown for quick staffing checks.">
          <div className="space-y-4">
            {(dashboard?.doctorsPerHospital || []).map((item) => {
              const maxDoctors = Math.max(...(dashboard?.doctorsPerHospital || [{ totalDoctors: 1 }]).map((row) => row.totalDoctors), 1);
              const width = `${(item.totalDoctors / maxDoctors) * 100}%`;

              return (
                <div key={item.hospitalId}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{item.hospitalName}</span>
                    <span className="text-slate-500">{item.totalDoctors} doctors</span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100">
                    <div className="h-3 rounded-full bg-gradient-to-r from-medical-500 to-medical-700" style={{ width }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Revenue summary" subtitle="Quick finance visibility without needing a dedicated chart library.">
          <div className="rounded-3xl bg-slate-950 p-6 text-white">
            <p className="text-sm text-white/70">Collected and outstanding consultation value</p>
            <p className="mt-4 text-4xl font-bold">{revenue?.summary?.totalRevenue ?? 0}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-white/70">Total bills</p>
                <p className="mt-2 text-2xl font-semibold">{revenue?.summary?.totalBills ?? 0}</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-white/70">Hospitals tracked</p>
                <p className="mt-2 text-2xl font-semibold">{dashboard?.metrics?.totalHospitals ?? 0}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div id="doctors">
        <Card title="Doctors" subtitle="All clinicians grouped with hospital affiliation and specialty." action={<Button variant="secondary" onClick={loadData} loading={loading}>Refresh Data</Button>}>
          <DataTable
            title="Doctor registry"
            rows={doctors}
            columns={[
              { key: 'id', header: 'ID' },
              { key: 'name', header: 'Name', render: (row) => row.user?.name },
              { key: 'email', header: 'Email', render: (row) => row.user?.email },
              { key: 'specialization', header: 'Specialization' },
              { key: 'hospital', header: 'Hospital', render: (row) => row.hospital?.name }
            ]}
          />
        </Card>
      </div>

      <div id="patients">
        <DataTable
          title="Patients"
          rows={patients}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'name', header: 'Name', render: (row) => row.user?.name },
            { key: 'email', header: 'Email', render: (row) => row.user?.email },
            { key: 'age', header: 'Age' },
            { key: 'gender', header: 'Gender' }
          ]}
        />
      </div>

      <div id="appointments">
        <DataTable
          title="Appointments"
          rows={appointments}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'patient', header: 'Patient', render: (row) => row.patient?.user?.name },
            { key: 'doctor', header: 'Doctor', render: (row) => row.doctor?.user?.name },
            { key: 'hospital', header: 'Hospital', render: (row) => row.hospital?.name },
            { key: 'date', header: 'Date' },
            { key: 'time', header: 'Time' },
            { key: 'status', header: 'Status' }
          ]}
        />
      </div>

      <div id="revenue" className="space-y-6">
        <JsonViewer title="Revenue Response" data={revenue || { info: 'No data yet' }} />
      </div>

      <div id="debug">
        <JsonViewer title="Latest API Response" data={lastResponse || { info: 'No response yet' }} />
      </div>
    </Layout>
  );
}

export default AdminPage;
