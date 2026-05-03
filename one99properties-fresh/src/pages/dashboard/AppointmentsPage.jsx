import { useEffect, useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { getAppointments } from '../../services/appointmentService';
import { formatDate } from '../../utils/formatters';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    async function load() {
      const data = await getAppointments();
      setAppointments(data);
    }

    load();
  }, []);

  return (
    <section className="dashboard-section">
      <PageHeader
        eyebrow="Appointments"
        title="Appointment queue"
        description="Internal-only view of appointment submissions captured from the public website."
      />

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Date</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Status</th>
              <th>Message</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{formatDate(item.date)}</td>
                <td>{item.phone}</td>
                <td>{item.email}</td>
                <td><StatusBadge status={item.status} /></td>
                <td>{item.message || 'No message'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
