import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatters';

export default function PropertyCard({ property }) {
  return (
    <article className="property-card">
      <img src={property.images?.[0]} alt={property.title} />
      <div className="property-card-body">
        <div className="property-meta">
          <span>{property.type}</span>
          <strong>{formatCurrency(property.price)}</strong>
        </div>
        <h3>{property.title}</h3>
        <p>{property.location}</p>
        <Link to={`/properties/${property.id}`} className="table-link">
          View Details
        </Link>
      </div>
    </article>
  );
}
