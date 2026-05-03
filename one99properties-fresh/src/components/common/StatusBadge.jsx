import { statusLabel } from '../../utils/formatters';

const statusClasses = {
  new: 'badge-neutral',
  in_progress: 'badge-info',
  follow_up: 'badge-warning',
  converted: 'badge-success',
  dropped: 'badge-danger',
  hot_lead: 'badge-hot',
  booked: 'badge-booked',
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${statusClasses[status] || 'badge-neutral'}`}>{statusLabel(status)}</span>;
}
