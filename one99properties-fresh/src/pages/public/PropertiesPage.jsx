import { useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import PropertyCard from '../../components/dashboard/PropertyCard';
import { getPublishedProperties } from '../../services/propertyService';

export default function PropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await getPublishedProperties();
        setProperties(data);
      } catch (nextError) {
        setError(nextError.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return (
    <section className="section">
      <div className="container">
        <PageHeader
          eyebrow="Properties"
          title="Current property submissions"
          description="This public catalogue reads from the properties table and links each entry to a detail page."
        />
        {loading ? <div className="screen-state">Loading properties...</div> : null}
        {error ? <div className="screen-state screen-error">{error}</div> : null}
        {!loading && !error ? (
          properties.length ? (
            <div className="property-grid">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <EmptyState title="No properties yet" description="Submitted properties will appear here once available." />
          )
        ) : null}
      </div>
    </section>
  );
}
