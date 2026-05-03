import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { getPropertyById } from '../../services/propertyService';
import { formatCurrency } from '../../utils/formatters';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await getPropertyById(id);
        setProperty(data);
      } catch (nextError) {
        setError(nextError.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  if (loading) return <div className="screen-state">Loading property...</div>;
  if (error) return <div className="screen-state screen-error">{error}</div>;
  if (!property) return <div className="screen-state">Property not found.</div>;

  return (
    <section className="section">
      <div className="container">
        <PageHeader eyebrow={property.type} title={property.title} description={property.location} />
        <div className="property-detail-grid">
          <div className="property-gallery">
            {property.images?.map((image) => (
              <img key={image} src={image} alt={property.title} />
            ))}
          </div>
          <aside className="property-detail-card">
            <p className="detail-price">{formatCurrency(property.price)}</p>
            <p>{property.description}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
