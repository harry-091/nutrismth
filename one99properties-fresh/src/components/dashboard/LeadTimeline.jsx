import { formatCurrency, formatDate, roleLabel, statusLabel, titleCase } from '../../utils/formatters';

function HistoryItem({ item }) {
  return (
    <div className="timeline-item">
      <div className="timeline-dot" />
      <div>
        <p className="timeline-title">
          {titleCase(item.action_type)} by {item.author?.email || 'System'}
        </p>
        <p className="timeline-copy">
          {item.action_type === 'status_change'
            ? `${statusLabel(item.old_value)} to ${statusLabel(item.new_value)}`
            : item.action_type === 'assignment'
              ? `${item.old_value || 'Unassigned'} to ${item.new_value || 'Unassigned'}`
              : item.action_type === 'booking_value'
                ? `${formatCurrency(item.old_value)} to ${formatCurrency(item.new_value)}`
                : `${item.old_value || 'No previous value'} to ${item.new_value || 'Updated'}`}
        </p>
        <span>{formatDate(item.created_at, true)}</span>
      </div>
    </div>
  );
}

function NoteItem({ item }) {
  return (
    <div className="timeline-item">
      <div className="timeline-dot timeline-dot-note" />
      <div>
        <p className="timeline-title">
          Note by {item.author?.email || 'Unknown'} ({roleLabel(item.author?.role)})
        </p>
        <p className="timeline-copy">{item.note}</p>
        <span>{formatDate(item.created_at, true)}</span>
      </div>
    </div>
  );
}

export default function LeadTimeline({ notes, history }) {
  const items = [
    ...history.map((entry) => ({ ...entry, kind: 'history' })),
    ...notes.map((entry) => ({ ...entry, kind: 'note' })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <div className="timeline-panel">
      <h3>Timeline</h3>
      <div className="timeline-list">
        {items.map((item) => (item.kind === 'history' ? <HistoryItem key={item.id} item={item} /> : <NoteItem key={item.id} item={item} />))}
      </div>
    </div>
  );
}
