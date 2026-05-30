import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import EnquiryForm from '../components/EnquiryForm'
import PropertyCard from '../components/PropertyCard'
import propertiesData from '../data/properties.json'
import agentsData from '../data/agents.json'

function formatPrice(price) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`
  if (price >= 100000) return `₹${(price / 100000).toFixed(0)} L`
  return `₹${price.toLocaleString('en-IN')}`
}

export default function PropertyDetail() {
  const { slug } = useParams()
  const property = propertiesData.find(p => p.slug === slug)

  if (!property) return <Navigate to="/" replace />

  const [activeImg, setActiveImg] = useState(0)
  const images = property.images?.length ? property.images : [property.primaryImage]
  const agent = agentsData.find(a => a.name === property.agentName) || agentsData[0]
  const similar = propertiesData.filter(p => p.propertyType === property.propertyType && p.slug !== slug).slice(0, 3)

  const stars = (n) => Array.from({ length: 5 }, (_, i) => (
    <i key={i} className="fas fa-star" style={{ color: i < Math.floor(n) ? 'var(--tvs-gold)' : '#ddd', fontSize: 12 }} />
  ))

  return (
    <>
      {/* Page Hero */}
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item">
                <Link to={`/properties/${property.listingType === 'Rent' ? 'rent' : 'buy'}`}
                  style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>
                  {property.propertyType}
                </Link>
              </li>
              <li className="breadcrumb-item active" style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {property.title}
              </li>
            </ol>
          </nav>
          <h1 style={{ fontSize: 26 }}><span>{property.title}</span></h1>
          <p><i className="fas fa-map-marker-alt me-1" style={{ color: 'var(--tvs-gold)' }} />{property.locality}, {property.city}</p>
        </div>
      </section>

      <div className="container py-5">
        <div className="row g-4">
          {/* Left column */}
          <div className="col-lg-8">
            {/* Gallery */}
            <div className="detail-gallery mb-4">
              <img
                src={images[activeImg]}
                alt={property.title}
                className="main-img rounded"
                style={{ borderRadius: 'var(--radius)' }}
              />
              {images.length > 1 && (
                <div className="thumbs mt-2">
                  {images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`View ${i + 1}`}
                      className={activeImg === i ? 'active' : ''}
                      onClick={() => setActiveImg(i)}
                      style={{ borderRadius: 6 }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Price + badges */}
            <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--tvs-black)' }}>
                {property.priceLabel || formatPrice(property.price)}
                {property.listingType === 'Rent' && <span style={{ fontSize: 14, fontWeight: 400, color: '#888' }}>/month</span>}
              </div>
              <span className={`badge-type`} style={{
                background: 'var(--tvs-gold)', color: 'var(--tvs-black)', fontSize: 12, fontWeight: 700,
                padding: '4px 12px', borderRadius: 4, textTransform: 'uppercase'
              }}>
                {property.propertyType}
              </span>
              <span className={`badge-status ${property.listingType === 'Rent' ? 'for-rent' : 'for-sale'}`} style={{
                background: property.listingType === 'Rent' ? 'rgba(14,156,64,0.12)' : 'rgba(201,162,39,0.12)',
                color: property.listingType === 'Rent' ? '#0e9c40' : 'var(--tvs-gold-dark)',
                padding: '4px 12px', borderRadius: 4, fontSize: 12, fontWeight: 600
              }}>
                For {property.listingType}
              </span>
            </div>

            {/* Meta Grid */}
            <div className="detail-meta-grid mb-4">
              {property.bhk && (
                <div className="detail-meta-item">
                  <i className="fas fa-bed" />
                  <div className="label">BHK</div>
                  <div className="value">{property.bhk}</div>
                </div>
              )}
              {property.area && (
                <div className="detail-meta-item">
                  <i className="fas fa-vector-square" />
                  <div className="label">Area</div>
                  <div className="value">{property.areaSqft} sqft</div>
                </div>
              )}
              {property.furnishing && (
                <div className="detail-meta-item">
                  <i className="fas fa-couch" />
                  <div className="label">Furnishing</div>
                  <div className="value">{property.furnishing}</div>
                </div>
              )}
              {property.facing && (
                <div className="detail-meta-item">
                  <i className="fas fa-compass" />
                  <div className="label">Facing</div>
                  <div className="value">{property.facing}</div>
                </div>
              )}
              {property.floor && (
                <div className="detail-meta-item">
                  <i className="fas fa-layer-group" />
                  <div className="label">Floor</div>
                  <div className="value">{property.floor}</div>
                </div>
              )}
              {property.carParking !== undefined && (
                <div className="detail-meta-item">
                  <i className="fas fa-parking" />
                  <div className="label">Parking</div>
                  <div className="value">{property.carParking ? `${property.carParking} Car${property.carParking > 1 ? 's' : ''}` : 'N/A'}</div>
                </div>
              )}
              <div className="detail-meta-item">
                <i className="fas fa-map-marker-alt" />
                <div className="label">Locality</div>
                <div className="value">{property.locality}</div>
              </div>
              <div className="detail-meta-item">
                <i className="fas fa-city" />
                <div className="label">City</div>
                <div className="value">{property.city}</div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-4">
              <h5 style={{ fontWeight: 700, marginBottom: 12 }}>About This Property</h5>
              <p style={{ color: '#555', lineHeight: 1.8, fontSize: 14 }}>{property.description}</p>
            </div>

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="mb-4">
                <h5 style={{ fontWeight: 700, marginBottom: 14 }}>Amenities & Features</h5>
                <div>
                  {property.amenities.map(a => (
                    <span key={a} className="amenity-tag">
                      <i className="fas fa-check-circle" />{a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Agent Info */}
            <div className="mb-4">
              <h5 style={{ fontWeight: 700, marginBottom: 14 }}>Property Agent</h5>
              <div className="p-4 rounded" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
                <div className="d-flex gap-3 align-items-start">
                  <img src={agent.photo} alt={agent.name} style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--tvs-gold)' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <strong style={{ fontSize: 16 }}>{agent.name}</strong>
                      {agent.isVerified && <span className="badge-rera"><i className="fas fa-check" />Verified</span>}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--tvs-gold)', fontWeight: 600, marginBottom: 4 }}>{agent.specialization}</div>
                    <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>{agent.experience} years experience • {agent.areas?.slice(0, 2).join(', ')}</div>
                    <div className="stars">{stars(agent.rating)} <span style={{ fontSize: 12, color: '#888', marginLeft: 4 }}>{agent.rating}</span></div>
                    <div className="d-flex gap-2 mt-3">
                      <a href={`tel:${agent.phone}`} className="btn-gold" style={{ padding: '8px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <i className="fas fa-phone" />Call
                      </a>
                      <a href={`https://wa.me/${agent.whatsapp}`} target="_blank" rel="noreferrer"
                        style={{ padding: '8px 18px', fontSize: 13, background: '#25D366', color: '#fff', borderRadius: 'var(--radius-sm)', display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                        <i className="fab fa-whatsapp" />WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column — Enquiry Form */}
          <div className="col-lg-4">
            <div style={{ position: 'sticky', top: 90 }}>
              <EnquiryForm propertyTitle={property.title} propertyId={property.id} />

              <div className="mt-3 p-3 rounded text-center" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
                <div style={{ fontSize: 13, color: '#888', marginBottom: 8 }}>Or reach us directly</div>
                <div className="d-flex gap-2">
                  <a href="tel:+917829107669" className="btn-black" style={{ flex: 1, padding: '10px', fontSize: 13, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <i className="fas fa-phone" />+91 78291 07669
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similar.length > 0 && (
          <div className="mt-5">
            <h4 style={{ fontWeight: 700, marginBottom: 24 }}>Similar Properties</h4>
            <div className="row g-4">
              {similar.map(p => (
                <div key={p.id} className="col-md-6 col-lg-4">
                  <PropertyCard property={p} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
