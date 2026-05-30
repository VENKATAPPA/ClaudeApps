import { Link } from 'react-router-dom'
import agentsData from '../data/agents.json'

function formatPrice(price) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`
  if (price >= 100000) return `₹${(price / 100000).toFixed(0)} L`
  return `₹${price.toLocaleString('en-IN')}`
}

export default function PropertyCard({ property }) {
  const {
    slug, title, listingType, propertyType, price, priceLabel,
    locality, city, bhk, areaSqft, primaryImage,
    agentName, agentId, furnishing
  } = property

  const agent = agentsData.find(a => a.id === agentId)
  const badgeClass = listingType === 'Rent' ? 'for-rent' : 'for-sale'
  const badgeText = listingType === 'Rent' ? 'For Rent' : 'For Sale'

  return (
    <div className="property-card">
      <Link to={`/properties/${slug}`}>
        <div className="img-wrap">
          <img src={primaryImage} alt={title} loading="lazy" />
          <span className="badge-type">{propertyType}</span>
          <span className={`badge-status ${badgeClass}`}>{badgeText}</span>
        </div>
      </Link>
      <div className="card-body">
        <div className="d-flex align-items-baseline gap-2">
          <div className="price">{priceLabel || formatPrice(price)}</div>
          {listingType === 'Rent' && <span className="price-note">/month</span>}
        </div>
        <Link to={`/properties/${slug}`}>
          <div className="prop-name">{title}</div>
        </Link>
        <div className="prop-location">
          <i className="fas fa-map-marker-alt" />
          {locality}, {city}
        </div>
        <div className="prop-meta">
          {bhk && (
            <div className="meta-item">
              <i className="fas fa-bed" />
              <span>{bhk}</span>
            </div>
          )}
          {areaSqft && (
            <div className="meta-item">
              <i className="fas fa-vector-square" />
              <span>{areaSqft} sqft</span>
            </div>
          )}
          {furnishing && (
            <div className="meta-item">
              <i className="fas fa-couch" />
              <span>{furnishing}</span>
            </div>
          )}
        </div>
      </div>
      <div className="card-footer-actions">
        <div className="agent-mini">
          {agent?.photo && <img src={agent.photo} alt={agentName} />}
          <span>{agentName || 'TVS Consultant'}</span>
        </div>
        <Link to={`/properties/${slug}`} className="btn-gold" style={{ padding: '6px 14px', fontSize: '12px' }}>
          View Details
        </Link>
      </div>
    </div>
  )
}
