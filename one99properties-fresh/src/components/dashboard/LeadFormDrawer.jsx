import { LEAD_CATEGORY, LEAD_PRIORITY, LEAD_SOURCES, PROPERTY_TYPES } from '../../config/constants';
import FormField from '../forms/FormField';

const emptyState = {
  name: '',
  phone: '',
  email: '',
  source: LEAD_SOURCES.MANUAL,
  status: 'new',
  lead_priority: 'normal',
  lead_type: 'buy',
  property_type: 'apartment',
  notes: '',
  budget: '',
  location: '',
  follow_up_date: '',
};

export default function LeadFormDrawer({
  values = emptyState,
  errors = {},
  users = [],
  onChange,
  onSubmit,
  submitting,
  onClose,
}) {
  return (
    <form className="drawer-card modal-card" onSubmit={onSubmit}>
      <div className="drawer-header">
        <div>
          <p className="eyebrow">Create Lead</p>
          <h3>Manual lead entry</h3>
        </div>
        {onClose ? (
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        ) : null}
      </div>

      <div className="drawer-grid">
        <FormField label="Name" error={errors.name}>
          <input className="input" value={values.name} onChange={(event) => onChange('name', event.target.value)} />
        </FormField>
        <FormField label="Phone" error={errors.phone}>
          <input className="input" value={values.phone} onChange={(event) => onChange('phone', event.target.value)} />
        </FormField>
        <FormField label="Email" error={errors.email}>
          <input className="input" value={values.email} onChange={(event) => onChange('email', event.target.value)} />
        </FormField>
        <FormField label="Source">
          <input className="input" value={values.source} onChange={(event) => onChange('source', event.target.value)} />
        </FormField>
        <FormField label="Category">
          <select className="input" value={values.lead_priority} onChange={(event) => onChange('lead_priority', event.target.value)}>
            {LEAD_PRIORITY.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Lead Type">
          <select className="input" value={values.lead_type} onChange={(event) => onChange('lead_type', event.target.value)}>
            {LEAD_CATEGORY.map((category) => (
              <option key={category} value={category}>
                {category.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Property Type" error={errors.property_type}>
          <select
            className="input"
            value={values.property_type}
            onChange={(event) => onChange('property_type', event.target.value)}
          >
            {PROPERTY_TYPES.map((propertyType) => (
              <option key={propertyType} value={propertyType}>
                {propertyType}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Assign To">
          <select className="input" value={values.assigned_to || ''} onChange={(event) => onChange('assigned_to', event.target.value)}>
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.email} ({user.role})
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Budget">
          <input
            className="input"
            type="number"
            min="0"
            value={values.budget}
            onChange={(event) => onChange('budget', event.target.value)}
          />
        </FormField>
        <FormField label="Location">
          <input className="input" value={values.location} onChange={(event) => onChange('location', event.target.value)} />
        </FormField>
        <FormField label="Follow-up Date">
          <input
            className="input"
            type="date"
            value={values.follow_up_date}
            onChange={(event) => onChange('follow_up_date', event.target.value)}
          />
        </FormField>
        <div className="span-full">
          <FormField label="Notes">
            <textarea className="input textarea" value={values.notes} onChange={(event) => onChange('notes', event.target.value)} />
          </FormField>
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Saving...' : 'Create Lead'}
      </button>
    </form>
  );
}
