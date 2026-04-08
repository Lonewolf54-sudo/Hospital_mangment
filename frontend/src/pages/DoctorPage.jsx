import { useEffect, useState } from 'react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import DataTable from '../components/DataTable';
import Input from '../components/Input';
import Layout from '../components/Layout';
import JsonViewer from '../components/JsonViewer';
import MetricCard from '../components/MetricCard';
import Modal from '../components/Modal';
import SectionTabs from '../components/SectionTabs';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import { doctorService } from '../services/api';

function DoctorPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lastResponse, setLastResponse] = useState(null);
  const [activeSection, setActiveSection] = useState('appointments');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    appointmentId: '',
    medicines: '',
    notes: ''
  });

  const loadAppointments = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await doctorService.getAppointments();
      setAppointments(response.data.data);
      setLastResponse(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Failed to load doctor appointments');
      setLastResponse(apiError.response?.data || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const updateStatus = async (appointmentId, status) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await doctorService.updateAppointmentStatus(appointmentId, { status });
      setSuccess(`Appointment ${status} successfully`);
      setLastResponse(response.data);
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Failed to update appointment');
      setLastResponse(apiError.response?.data || null);
      setLoading(false);
    }
  };

  const handlePrescriptionChange = (event) => {
    setPrescriptionForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value
    }));
  };

  const handleAddPrescription = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await doctorService.addPrescription({
        appointmentId: Number(prescriptionForm.appointmentId),
        medicines: prescriptionForm.medicines,
        notes: prescriptionForm.notes
      });
      setSuccess('Prescription added successfully');
      setLastResponse(response.data);
      setModalOpen(false);
      setSelectedAppointment(null);
      setPrescriptionForm({
        appointmentId: '',
        medicines: '',
        notes: ''
      });
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Failed to add prescription');
      setLastResponse(apiError.response?.data || null);
      setLoading(false);
    }
  };

  const openPrescriptionModal = (appointment) => {
    setSelectedAppointment(appointment);
    setPrescriptionForm({
      appointmentId: String(appointment.id),
      medicines: '',
      notes: ''
    });
    setModalOpen(true);
  };

  return (
    <Layout
      title="Doctor Dashboard"
      subtitle="Review assigned consultations, update statuses, and issue prescriptions with clear workflow states."
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <Toast variant={error ? 'error' : 'success'} message={error || success} />
      {loading && !appointments.length ? <Spinner label="Loading doctor appointments..." /> : null}

      <SectionTabs
        active={activeSection}
        onChange={setActiveSection}
        items={[
          { label: 'Appointments', value: 'appointments' },
          { label: 'Prescriptions', value: 'prescriptions' },
          { label: 'API Debug', value: 'debug' }
        ]}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Pending reviews" value={appointments.filter((item) => item.status === 'pending').length} />
        <MetricCard
          label="Accepted visits"
          value={appointments.filter((item) => item.status === 'accepted').length}
          tone="green"
        />
        <MetricCard
          label="Completed visits"
          value={appointments.filter((item) => item.status === 'completed').length}
          tone="slate"
        />
      </div>

      <div id="appointments">
        <Card
          title="Assigned Appointments"
          subtitle="Status badges and actions are designed to mimic a modern clinical queue."
          action={<Button variant="secondary" onClick={loadAppointments} loading={loading}>Refresh</Button>}
        >
          <DataTable
            title="Today's and historical appointments"
            rows={appointments}
            columns={[
              { key: 'id', header: 'ID' },
              { key: 'patient', header: 'Patient', render: (row) => row.patient?.user?.name },
              { key: 'hospital', header: 'Hospital', render: (row) => row.hospital?.name },
              { key: 'date', header: 'Date' },
              { key: 'time', header: 'Time' },
              { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status}>{row.status}</Badge> },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => updateStatus(row.id, 'accepted')} loading={loading}>Accept</Button>
                    <Button size="sm" variant="danger" onClick={() => updateStatus(row.id, 'rejected')} loading={loading}>
                      Reject
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => updateStatus(row.id, 'completed')} loading={loading}>
                      Complete
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => openPrescriptionModal(row)}>
                      Add Prescription
                    </Button>
                  </div>
                )
              }
            ]}
          />
        </Card>
      </div>

      <div id="prescriptions">
        <Card title="Prescription workflow" subtitle="Use the action button in the appointment queue to open the prescription modal for a completed visit.">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-500">Step 1</p>
              <p className="mt-2 font-semibold text-slate-900">Accept appointment</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-500">Step 2</p>
              <p className="mt-2 font-semibold text-slate-900">Mark it completed</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-500">Step 3</p>
              <p className="mt-2 font-semibold text-slate-900">Open modal and save prescription</p>
            </div>
          </div>
        </Card>
      </div>

      <div id="debug">
        <JsonViewer title="Latest API Response" data={lastResponse || { info: 'No response yet' }} />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Prescription"
        description={`Appointment #${selectedAppointment?.id || ''} for ${selectedAppointment?.patient?.user?.name || 'patient'}`}
      >
        <form onSubmit={handleAddPrescription} className="space-y-4">
          <Input
            label="Appointment ID"
            name="appointmentId"
            type="number"
            value={prescriptionForm.appointmentId}
            onChange={handlePrescriptionChange}
          />
          <Input
            label="Medicines"
            name="medicines"
            as="textarea"
            rows="5"
            value={prescriptionForm.medicines}
            onChange={handlePrescriptionChange}
          />
          <Input
            label="Notes"
            name="notes"
            as="textarea"
            rows="4"
            value={prescriptionForm.notes}
            onChange={handlePrescriptionChange}
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>Save Prescription</Button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}

export default DoctorPage;
