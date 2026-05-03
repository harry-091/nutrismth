import { ArrowRight, Building2, Handshake, House, KeyRound, MapPinned, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';

const services = [
  {
    title: 'Residential sales',
    text: 'Apartment, villa, and resale support for owners and buyers who want practical guidance on pricing, viewings, and closure.',
    icon: House,
  },
  {
    title: 'Rental assistance',
    text: 'Rental listings, tenant enquiries, and site visit coordination for homes and commercial spaces.',
    icon: KeyRound,
  },
  {
    title: 'Property sourcing',
    text: 'Shortlisting based on location, budget, and intent so clients are not spending weekends on irrelevant inventory.',
    icon: MapPinned,
  },
  {
    title: 'Owner representation',
    text: 'Support for owners who want listing visibility, enquiry handling, and follow-up without running the entire process themselves.',
    icon: Handshake,
  },
];

const markets = [
  {
    title: 'Mira Road and surrounding belt',
    text: 'Owner listings, family apartments, investor inventory, and rental movement across active residential pockets.',
    image:
      'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'Andheri and eastern corridor',
    text: 'Commercial requirements, compact homes, and fast-moving client enquiries near business and transit zones.',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
  },
];

const reasons = [
  'Site visit requests and owner enquiries are handled from one working system.',
  'Property submissions include pricing, type, location, and image-based review.',
  'Internal follow-up stays organized so serious enquiries are not lost after the first call.',
];

export default function LandingPage() {
  return (
    <>
      <section className="hero-panel">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">Real Estate Sales And Rentals</p>
            <h1>Property buying, selling, rentals, and owner listings handled with direct local follow-up.</h1>
            <p className="hero-copy">
              One99Properties works with buyers, tenants, investors, and property owners who need responsive dealing,
              practical market guidance, and a team that actually follows up.
            </p>
            <div className="hero-actions">
              <Link to="/book-appointment" className="btn btn-primary">
                Book Appointment
              </Link>
              <Link to="/list-property" className="btn btn-secondary">
                List Your Property
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Login / Lead Management
              </Link>
              <Link to="/properties" className="btn btn-ghost">
                View Properties
              </Link>
            </div>
          </div>

          <div className="hero-visual-grid">
            <article className="hero-image-card hero-image-large">
              <img
                src="https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80"
                alt="Modern residential property exterior"
              />
              <div className="hero-image-copy">
                <strong>Residential and rental inventory</strong>
                <p>Buyer enquiries, owner listings, and viewing coordination from one desk.</p>
              </div>
            </article>

            <article className="hero-image-card">
              <img
                src="https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80"
                alt="Interior of a staged property"
              />
            </article>

            <article className="hero-image-card">
              <img
                src="https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80"
                alt="Apartment kitchen and living area"
              />
            </article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">What We Do</p>
            <h2>Real estate support for buyers, tenants, investors, and property owners.</h2>
          </div>
          <div className="feature-grid">
            {services.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="feature-card">
                  <span className="feature-icon">
                    <Icon size={18} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <div className="section-heading">
            <p className="eyebrow">Service Areas</p>
            <h2>Working across active residential and commercial pockets.</h2>
          </div>
          <div className="market-grid">
            {markets.map((market) => (
              <article key={market.title} className="market-card">
                <img src={market.image} alt={market.title} />
                <div className="market-copy">
                  <h3>{market.title}</h3>
                  <p>{market.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container dealer-grid">
          <article className="dealer-panel">
            <p className="eyebrow">For Property Owners</p>
            <h2>List your property with photos, pricing, and location details.</h2>
            <p>
              Owners can submit sale or rental inventory directly so the team can review the details, position it
              correctly, and respond to enquiries with the right context.
            </p>
            <Link to="/list-property" className="inline-link">
              Submit a property
              <ArrowRight size={16} />
            </Link>
          </article>

          <article className="dealer-panel dealer-panel-dark">
            <p className="eyebrow">For Buyers And Tenants</p>
            <h2>Speak to the team, share the requirement, and book a visit.</h2>
            <p>
              Appointment requests go straight into the follow-up desk so your requirement does not disappear after the
              first call.
            </p>
            <Link to="/book-appointment" className="inline-link inline-link-light">
              Book an appointment
              <PhoneCall size={16} />
            </Link>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="container trust-panel">
          <div>
            <p className="eyebrow">Why Clients Reach Out</p>
            <h2>A dealer setup that stays practical and responsive.</h2>
          </div>
          <div className="trust-list">
            {reasons.map((point) => (
              <div key={point} className="trust-item">
                <Building2 size={18} />
                <p>{point}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
