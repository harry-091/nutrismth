import { LEAD_CATEGORY, LEAD_STATUS, PROPERTY_TYPES } from '../../config/constants';

export default function LeadFilters({ filters, onChange }) {
  return (
    <div className="filter-grid">
      <input
        className="input"
        placeholder="Search name, phone, or email"
        value={filters.search}
        onChange={(event) => onChange('search', event.target.value)}
      />
      <select className="input" value={filters.status} onChange={(event) => onChange('status', event.target.value)}>
        <option value="">All statuses</option>
        {LEAD_STATUS.map((status) => (
          <option key={status} value={status}>
            {status.replaceAll('_', ' ')}
          </option>
        ))}
      </select>
      <select className="input" value={filters.category} onChange={(event) => onChange('category', event.target.value)}>
        <option value="">All categories</option>
        {LEAD_CATEGORY.map((category) => (
          <option key={category} value={category}>
            {category.replaceAll('_', ' ')}
          </option>
        ))}
      </select>
      <select
        className="input"
        value={filters.propertyType}
        onChange={(event) => onChange('propertyType', event.target.value)}
      >
        <option value="">All property types</option>
        {PROPERTY_TYPES.map((propertyType) => (
          <option key={propertyType} value={propertyType}>
            {propertyType}
          </option>
        ))}
      </select>
    </div>
  );
}
