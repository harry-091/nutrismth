import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import FormField from '../../components/forms/FormField';
import LeadTimeline from '../../components/dashboard/LeadTimeline';
import { LEAD_STATUS } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useRoleAccess } from '../../hooks/useRoleAccess';
import { getAssignableUsers } from '../../services/authService';
import { createLeadHistory, createLeadNote, getLeadById, getLeadTimeline, updateLead } from '../../services/leadService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function LeadDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const access = useRoleAccess();
  const [lead, setLead] = useState(null);
  const [timeline, setTimeline] = useState({ notes: [], history: [] });
  const [users, setUsers] = useState([]);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('new');
  const [assignedTo, setAssignedTo] = useState('');
  const [bookingValue, setBookingValue] = useState('');

  async function load() {
    const [leadData, timelineData, userData] = await Promise.all([
      getLeadById(id),
      getLeadTimeline(id),
      getAssignableUsers(),
    ]);

    setLead(leadData);
    setTimeline(timelineData);
    setUsers(userData);
    setStatus(leadData.status);
    setAssignedTo(leadData.assigned_to || '');
    setBookingValue(leadData.booking_value || '');
  }

  useEffect(() => {
    load();
  }, [id]);

  if (!lead) return <div className="screen-state">Loading lead...</div>;

  async function handleStatusChange(nextStatus) {
    if (nextStatus === lead.status) return;
    await updateLead(lead.id, { status: nextStatus });
    await createLeadHistory({
      lead_id: lead.id,
      action_type: 'status_change',
      old_value: lead.status,
      new_value: nextStatus,
      created_by: user.id,
    });
    await load();
  }

  async function handleAssign() {
    if (!(access.isManager || access.isAdmin)) return;
    await updateLead(lead.id, { assigned_to: assignedTo || null });
    await createLeadHistory({
      lead_id: lead.id,
      action_type: 'assignment',
      old_value: lead.assigned_user?.email || '',
      new_value: users.find((item) => item.id === assignedTo)?.email || '',
      created_by: user.id,
    });
    await load();
  }

  async function handleNoteSubmit(event) {
    event.preventDefault();
    if (!note.trim()) return;
    await createLeadNote({
      lead_id: lead.id,
      note,
      created_by: user.id,
    });
    setNote('');
    await load();
  }

  async function handleBookingUpdate() {
    if (!(access.isManager || access.isAdmin)) return;
    await updateLead(lead.id, {
      booking_value: bookingValue ? Number(bookingValue) : null,
      status: bookingValue ? 'booked' : lead.status,
    });
    await createLeadHistory({
      lead_id: lead.id,
      action_type: 'booking_value',
      old_value: String(lead.booking_value || ''),
      new_value: String(bookingValue || ''),
      created_by: user.id,
    });
    await load();
  }

  return (
    <section className="dashboard-section">
      <PageHeader
        eyebrow="Lead Detail"
        title={lead.name}
        description={`${lead.phone} · ${lead.email || 'No email'} · ${lead.source}`}
        actions={<StatusBadge status={lead.status} />}
      />

      <div className="detail-grid">
        <div className="detail-card">
          <h3>Basic info</h3>
          <div className="detail-list">
            <p><strong>Category:</strong> {lead.category}</p>
            <p><strong>Property type:</strong> {lead.property_type}</p>
            <p><strong>Follow-up:</strong> {formatDate(lead.follow_up_date)}</p>
            <p><strong>Created:</strong> {formatDate(lead.created_at, true)}</p>
            <p><strong>Booking value:</strong> {formatCurrency(lead.booking_value)}</p>
          </div>
        </div>

        <div className="detail-card">
          <h3>Status & assignment</h3>
          <FormField label="Status">
            <select className="input" value={status} onChange={(event) => setStatus(event.target.value)}>
              {LEAD_STATUS.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll('_', ' ')}
                </option>
              ))}
            </select>
          </FormField>
          <button className="btn btn-secondary" type="button" onClick={() => handleStatusChange(status)}>
            Update Status
          </button>

          <FormField label="Assigned To">
            <select className="input" value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)}>
              <option value="">Unassigned</option>
              {users.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.email} ({item.role})
                </option>
              ))}
            </select>
          </FormField>
          <button className="btn btn-secondary" type="button" disabled={!(access.isManager || access.isAdmin)} onClick={handleAssign}>
            Save Assignment
          </button>

          <FormField label="Booking Value">
            <input className="input" type="number" min="0" value={bookingValue} onChange={(event) => setBookingValue(event.target.value)} />
          </FormField>
          <button className="btn btn-secondary" type="button" disabled={!(access.isManager || access.isAdmin)} onClick={handleBookingUpdate}>
            Update Booking
          </button>
        </div>
      </div>

      <div className="detail-grid">
        <form className="detail-card" onSubmit={handleNoteSubmit}>
          <h3>Add note</h3>
          <FormField label="Internal note">
            <textarea className="input textarea" value={note} onChange={(event) => setNote(event.target.value)} />
          </FormField>
          <button className="btn btn-primary" type="submit">
            Save Note
          </button>
        </form>

        <LeadTimeline notes={timeline.notes} history={timeline.history} />
      </div>
    </section>
  );
}
