import { useEffect, useMemo, useState } from 'react';
import Button from '../components/Button';
import Card from '../components/Card';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import JsonViewer from '../components/JsonViewer';
import MetricCard from '../components/MetricCard';
import SectionTabs from '../components/SectionTabs';
import Spinner from '../components/Spinner';
import Input from '../components/Input';
import Toast from '../components/Toast';
import { patientService } from '../services/api';

function PatientPage() {
  const [dashboard, setDashboard] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lastResponse, setLastResponse] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');
  const [form, setForm] = useState({
    hospitalId: '',
    specialization: '',
    doctorId: '',
    date: '',
    time: ''
  });

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const [dashboardRes, appointmentsRes, prescriptionsRes, billsRes] = await Promise.all([
        patientService.getDashboard(),
        patientService.getAppointments(),
        patientService.getPrescriptions(),
        patientService.getBills()
      ]);

      setDashboard(dashboardRes.data.data);
      setAppointments(appointmentsRes.data.data);
      setPrescriptions(prescriptionsRes.data.data);
      setBills(billsRes.data.data);
      setLastResponse({
        dashboard: dashboardRes.data,
        appointments: appointmentsRes.data,
        prescriptions: prescriptionsRes.data,
        bills: billsRes.data
      });
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Failed to load patient data');
      setLastResponse(apiError.response?.data || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const specializations = useMemo(() => {
    const doctors = dashboard?.doctors || [];
    const filteredByHospital = form.hospitalId
      ? doctors.filter((doctor) => String(doctor.hospitalId) === String(form.hospitalId))
      : doctors;

    return [...new Set(filteredByHospital.map((doctor) => doctor.specialization))];
  }, [dashboard, form.hospitalId]);

  const filteredDoctors = useMemo(() => {
    const doctors = dashboard?.doctors || [];

    return doctors.filter((doctor) => {
      const matchesHospital = form.hospitalId ? String(doctor.hospitalId) === String(form.hospitalId) : true;
      const matchesSpecialization = form.specialization ? doctor.specialization === form.specialization : true;
      return matchesHospital && matchesSpecialization;
    });
  }, [dashboard, form.hospitalId, form.specialization]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'hospitalId' ? { specialization: '', doctorId: '' } : {}),
      ...(name === 'specialization' ? { doctorId: '' } : {})
    }));
  };

  const handleBookAppointment = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...form,
        hospitalId: Number(form.hospitalId),
        doctorId: Number(form.doctorId)
      };
      const response = await patientService.bookAppointment(payload);
      setSuccess('Appointment booked successfully');
      setLastResponse(response.data);
      setForm({
        hospitalId: '',
        specialization: '',
        doctorId: '',
        date: '',
        time: ''
      });
      await loadData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Failed to book appointment');
      setLastResponse(apiError.response?.data || null);
      setLoading(false);
    }
  };

  return (
    <Layout
      title="Patient Dashboard"
      subtitle="Book appointments, review prescriptions, and track billing from one clean clinical workspace."
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <Toast variant={error ? 'error' : 'success'} message={error || success} />
      {loading && !dashboard ? <Spinner label="Loading patient dashboard..." /> : null}

      <SectionTabs
        active={activeSection}
        onChange={setActiveSection}
        items={[
          { label: 'Overview', value: 'overview' },
          { label: 'Book', value: 'book' },
          { label: 'Appointments', value: 'appointments' },
          { label: 'Prescriptions', value: 'prescriptions' },
          { label: 'Bills', value: 'bills' },
          { label: 'API Debug', value: 'debug' }
        ]}
      />

      <div id="overview" className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <MetricCard
              label="Upcoming appointments"
              value={appointments.filter((item) => item.status !== 'completed' && item.status !== 'rejected').length}
              helper="Pending and active consultations"
            />
            <MetricCard
              label="Active prescriptions"
              value={prescriptions.length}
              helper="Available to review anytime"
              tone="green"
            />
            <MetricCard
              label="Outstanding bills"
              value={bills.filter((bill) => bill.status === 'unpaid').length}
              helper="Track payment-ready visits"
              tone="slate"
            />
          </div>

          <Card title="Quick snapshot" subtitle="Your next visit and latest healthcare activity.">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl bg-medical-50 p-5">
                <p className="text-sm font-medium text-medical-700">Next appointment</p>
                {appointments.length ? (
                  <>
                    <p className="mt-3 text-xl font-semibold">{appointments[0]?.doctor?.user?.name || 'Doctor not assigned'}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {appointments[0]?.hospital?.name} on {appointments[0]?.date} at {appointments[0]?.time}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">No appointments booked yet.</p>
                )}
              </div>
              <div className="rounded-3xl bg-emerald-50 p-5">
                <p className="text-sm font-medium text-emerald-700">Health tips</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  <li>Stay hydrated before and after consultations.</li>
                  <li>Carry previous prescriptions for specialist visits.</li>
                  <li>Use the dashboard to monitor billing and visit history.</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>

        <Card title="Patient profile" subtitle="Live data returned from the dashboard endpoint.">
          <div className="space-y-4 text-sm text-slate-600">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Name</p>
              <p className="mt-2 text-base font-semibold text-slate-900">{dashboard?.patient?.name || '-'}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Age</p>
                <p className="mt-2 text-base font-semibold text-slate-900">{dashboard?.patient?.age || '-'}</p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Gender</p>
                <p className="mt-2 text-base font-semibold text-slate-900">{dashboard?.patient?.gender || '-'}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card id="book" title="Book Appointment" subtitle="Hospital -> Department -> Doctor filtering keeps selections clean and realistic.">
        <form onSubmit={handleBookAppointment} className="grid gap-4 lg:grid-cols-5">
          <Input label="Hospital" name="hospitalId" as="select" value={form.hospitalId} onChange={handleChange}>
            <option value="">Select hospital</option>
            {(dashboard?.hospitals || []).map((hospital) => (
              <option key={hospital.id} value={hospital.id}>
                {hospital.name}
              </option>
            ))}
          </Input>

          <Input label="Department" name="specialization" as="select" value={form.specialization} onChange={handleChange}>
            <option value="">Select department</option>
            {specializations.map((specialization) => (
              <option key={specialization} value={specialization}>
                {specialization}
              </option>
            ))}
          </Input>

          <Input label="Doctor" name="doctorId" as="select" value={form.doctorId} onChange={handleChange}>
            <option value="">
              {filteredDoctors.length ? 'Select doctor' : 'No doctors available'}
            </option>
            {filteredDoctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.user?.name} - {doctor.specialization}
              </option>
            ))}
          </Input>

          <Input label="Date" name="date" type="date" value={form.date} onChange={handleChange} />
          <Input label="Time" name="time" type="time" value={form.time} onChange={handleChange} />

          <div className="lg:col-span-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Choose a hospital first, then department and doctor will narrow automatically.
            </p>
            <Button type="submit" loading={loading}>
              Confirm Appointment
            </Button>
          </div>
        </form>
      </Card>

      <div id="appointments">
        <DataTable
          title="Appointments"
          rows={appointments}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'date', header: 'Date' },
            { key: 'time', header: 'Time' },
            { key: 'status', header: 'Status' },
            { key: 'doctorName', header: 'Doctor', render: (row) => row.doctor?.user?.name },
            { key: 'specialization', header: 'Department', render: (row) => row.doctor?.specialization },
            { key: 'hospitalName', header: 'Hospital', render: (row) => row.hospital?.name }
          ]}
        />
      </div>

      <div id="prescriptions">
        <DataTable
          title="Prescriptions"
          rows={prescriptions}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'doctorName', header: 'Doctor', render: (row) => row.doctor?.user?.name },
            { key: 'medicines', header: 'Medicines' },
            { key: 'notes', header: 'Notes' },
            { key: 'appointmentDate', header: 'Appointment Date', render: (row) => row.appointment?.date }
          ]}
        />
      </div>

      <div id="bills">
        <DataTable
          title="Bills"
          rows={bills}
          columns={[
            { key: 'id', header: 'ID' },
            { key: 'amount', header: 'Amount' },
            { key: 'status', header: 'Status' },
            { key: 'doctorName', header: 'Doctor', render: (row) => row.appointment?.doctor?.user?.name },
            { key: 'hospitalName', header: 'Hospital', render: (row) => row.appointment?.hospital?.name }
          ]}
        />
      </div>

      <div id="debug">
        <JsonViewer title="Latest API Response" data={lastResponse || { info: 'No response yet' }} />
      </div>
    </Layout>
  );
}

export default PatientPage;
