import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { formatCurrency, formatDate, roleLabel } from '../../utils/formatters';

export default function LeadTable({ leads }) {
  return (
    <div className="table-card">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th>Category</th>
            <th>Property Type</th>
            <th>Assigned To</th>
            <th>Follow-up</th>
            <th>Booking Value</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td>
                <strong>{lead.name}</strong>
                <span>{lead.phone}</span>
              </td>
              <td>
                <StatusBadge status={lead.status} />
              </td>
              <td>{lead.category}</td>
              <td>{lead.property_type}</td>
              <td>
                {lead.assigned_user?.email || 'Unassigned'}
                {lead.assigned_user?.role ? <span>{roleLabel(lead.assigned_user.role)}</span> : null}
              </td>
              <td>{formatDate(lead.follow_up_date)}</td>
              <td>{formatCurrency(lead.booking_value)}</td>
              <td>
                <Link to={`/dashboard/leads/${lead.id}`} className="table-link">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
