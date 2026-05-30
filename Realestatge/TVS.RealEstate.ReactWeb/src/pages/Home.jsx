import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PropertyCard from '../components/PropertyCard'
import propertiesData from '../data/properties.json'
import projectsData from '../data/projects.json'
import testimonialsData from '../data/testimonials.json'

const TABS = ['Buy', 'Rent', 'Commercial', 'Agricultural', 'Plots']
const LOCALITIES = ['RR Nagar', 'JP Nagar', 'Koramangala', 'Indiranagar', 'HSR Layout',
  'Whitefield', 'Electronic City', 'Hebbal', 'Yelahanka', 'Marathahalli', 'BTM Layout',
  'Bannerghatta Road', 'Sarjapur Road', 'Kengeri', 'Mysore Road']

function formatPrice(p) {
  if (p >= 10000000) return `₹${(p / 10000000).toFixed(2)} Cr`
  if (p >= 100000) return `₹${(p / 100000).toFixed(0)} L`
  return `₹${p.toLocaleString('en-IN')}`
}

export default function Home() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Buy')
  const [location, setLocation] = useState('')
  const [keyword, setKeyword] = useState('')

  const featured = propertiesData.slice(0, 6)

  const handleSearch = () => {
    const tabMap = {
      Buy: '/properties/buy',
      Rent: '/properties/rent',
      Commercial: '/properties/commercial',
      Agricultural: '/properties/agricultural',
      Plots: '/properties/plots'
    }
    navigate(`${tabMap[activeTab]}?loc=${location}&q=${keyword}`)
  }

  const stars = (n) => Array.from({ length: 5 }, (_, i) =>
    <i key={i} className={`fas fa-star${i < n ? '' : '-o'}`} style={{ color: 'var(--tvs-gold)', fontSize: 12 }} />
  )

  return (
    <>
      {/* ── HERO ── */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">Bangalore's Trusted Property Consultants</div>
            <h1 className="hero-title">
              Find Your <span className="gold">Dream Property</span><br />
              In Bangalore
            </h1>
            <p className="hero-subtitle">
              Residential • Commercial • Agricultural • Plots — All under one roof
            </p>

            {/* Search Widget */}
            <div className="search-widget mx-auto" style={{ maxWidth: 860 }}>
              <div className="search-tabs">
                {TABS.map(t => (
                  <button
                    key={t}
                    className={`search-tab${activeTab === t ? ' active' : ''}`}
                    onClick={() => setActiveTab(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="search-body">
                <div style={{ flex: 1, minWidth: 180 }}>
                  <select
                    className="form-select"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                  >
                    <option value="">Select Locality</option>
                    {LOCALITIES.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div style={{ flex: 2, minWidth: 200 }}>
                  <input
                    className="form-control"
                    placeholder="Search by project, locality or keyword..."
                    value={keyword}
                    onChange={e => setKeyword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <button className="btn-search" onClick={handleSearch}>
                  <i className="fas fa-search me-2" />Search
                </button>
              </div>
            </div>

            {/* Hero Stats */}
            <div className="hero-stats">
              {[
                { num: '500+', lbl: 'Properties Sold' },
                { num: '16+', lbl: 'Listings Available' },
                { num: '4', lbl: 'Expert Agents' },
                { num: '10+', lbl: 'Years Experience' },
              ].map(s => (
                <div key={s.lbl} className="hero-stat">
                  <span className="num">{s.num}</span>
                  <span className="lbl">{s.lbl}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURED PROPERTIES ── */}
      <section className="section-pad bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <div className="section-divider mx-auto" />
            <h2 className="section-heading">Featured <span>Properties</span></h2>
            <p className="section-subheading">Handpicked properties for you in Bangalore</p>
          </div>
          <div className="row g-4">
            {featured.map(p => (
              <div key={p.id} className="col-md-6 col-lg-4">
                <PropertyCard property={p} />
              </div>
            ))}
          </div>
          <div className="text-center mt-5">
            <Link to="/properties/buy" className="btn-gold me-3" style={{ padding: '12px 32px', display: 'inline-block' }}>
              View All Properties
            </Link>
            <Link to="/projects" className="btn-outline-gold" style={{ padding: '12px 32px', display: 'inline-block' }}>
              Explore Projects
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS BANNER ── */}
      <section className="stats-banner">
        <div className="container">
          <div className="row g-4 text-center">
            {[
              { num: '500+', lbl: 'Happy Clients' },
              { num: '16+', lbl: 'Live Listings' },
              { num: '3', lbl: 'Ongoing Projects' },
              { num: '4', lbl: 'Verified Agents' },
              { num: '₹50 Cr+', lbl: 'Deals Closed' },
            ].map(s => (
              <div key={s.lbl} className="col-6 col-lg">
                <div className="stat-item">
                  <span className="stat-num">{s.num}</span>
                  <div className="stat-label">{s.lbl}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section className="section-pad">
        <div className="container">
          <div className="text-center mb-5">
            <div className="section-divider mx-auto" />
            <h2 className="section-heading">Our <span>Services</span></h2>
            <p className="section-subheading">End-to-end real estate solutions for every need</p>
          </div>
          <div className="row g-4">
            {[
              { icon: 'fa-home', title: 'Buy / Sell Property', desc: 'Find your perfect home or sell your property at the best market price with our expert guidance.', link: '/properties/buy' },
              { icon: 'fa-key', title: 'Rental Properties', desc: 'Explore verified rental properties across Bangalore with flexible terms and quick possession.', link: '/properties/rent' },
              { icon: 'fa-building', title: 'Commercial Spaces', desc: 'Office spaces, retail shops, and warehouses in prime business locations across Bangalore.', link: '/properties/commercial' },
              { icon: 'fa-seedling', title: 'Agricultural Land', desc: 'Investment in fertile agricultural land across Karnataka with clear title verification.', link: '/properties/agricultural' },
              { icon: 'fa-map-marked-alt', title: 'Plots & Land', desc: 'Residential and commercial plots in developing corridors with high appreciation potential.', link: '/properties/plots' },
              { icon: 'fa-calculator', title: 'EMI Calculator', desc: 'Plan your home loan smartly with our interactive EMI calculator and financial guidance.', link: '/emi-calculator' },
            ].map(s => (
              <div key={s.title} className="col-md-6 col-lg-4">
                <Link to={s.link} style={{ display: 'block', textDecoration: 'none' }}>
                  <div className="service-card">
                    <div className="service-icon"><i className={`fas ${s.icon}`} /></div>
                    <h5>{s.title}</h5>
                    <p>{s.desc}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEW PROJECTS ── */}
      <section className="section-pad" style={{ background: 'var(--tvs-gray-100)' }}>
        <div className="container">
          <div className="text-center mb-5">
            <div className="section-divider mx-auto" />
            <h2 className="section-heading">New <span>Projects</span></h2>
            <p className="section-subheading">Premium developer projects with RERA registration</p>
          </div>
          <div className="row g-4">
            {projectsData.map(proj => (
              <div key={proj.id} className="col-md-6 col-lg-4">
                <Link to={`/projects/${proj.slug}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
                  <div className="project-card">
                    <div className="img-wrap">
                      <img src={proj.primaryImage} alt={proj.name} loading="lazy" />
                      <span className="badge-proj">{proj.status}</span>
                    </div>
                    <div className="card-body">
                      {proj.isReraRegistered && (
                        <span className="badge-rera mb-2 d-inline-flex">
                          <i className="fas fa-shield-alt" />RERA Registered
                        </span>
                      )}
                      <div className="proj-name">{proj.name}</div>
                      <div className="proj-dev">{proj.developer}</div>
                      <div className="proj-location"><i className="fas fa-map-marker-alt" />{proj.location}, {proj.city}</div>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div className="proj-price">{proj.minPriceLabel} – {proj.maxPriceLabel}</div>
                        <small style={{ color: 'var(--tvs-gray-600)', fontSize: 12 }}>{proj.bhkConfig}</small>
                      </div>
                      <div>
                        <div className="d-flex justify-content-between mb-1" style={{ fontSize: 12, color: '#888' }}>
                          <span>Construction Progress</span>
                          <span>{proj.completionPercent}%</span>
                        </div>
                        <div className="progress">
                          <div className="progress-bar" style={{ width: `${proj.completionPercent}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-5">
            <Link to="/projects" className="btn-gold" style={{ padding: '12px 32px', display: 'inline-block' }}>
              View All Projects
            </Link>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section-pad">
        <div className="container">
          <div className="text-center mb-5">
            <div className="section-divider mx-auto" />
            <h2 className="section-heading">What Our <span>Clients</span> Say</h2>
            <p className="section-subheading">500+ happy families trust TVS Real Estate</p>
          </div>
          <div className="row g-4">
            {testimonialsData.map(t => (
              <div key={t.id} className="col-md-6 col-lg-4">
                <div className="testimonial-card">
                  <div className="quote-icon"><i className="fas fa-quote-left" /></div>
                  <p className="content">"{t.content}"</p>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="author">
                      <img src={t.photo} alt={t.name} />
                      <div>
                        <div className="author-name">{t.name}</div>
                        <div className="author-meta">{t.propertyType} • {t.city}</div>
                      </div>
                    </div>
                    <div className="stars">{stars(t.rating)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY TVS ── */}
      <section className="section-pad" style={{ background: 'var(--tvs-gray-100)' }}>
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="section-divider" />
              <h2 className="section-heading">Why Choose <span>TVS Real Estate</span>?</h2>
              <p style={{ color: '#666', marginBottom: 28 }}>
                With over a decade of experience in Bangalore's dynamic real estate market, TVS Real Estate Consultants
                has built a reputation for transparency, integrity, and exceptional service.
              </p>
              {[
                { icon: 'fa-shield-alt', title: 'Verified Listings', desc: 'Every property is personally verified by our team before listing.' },
                { icon: 'fa-handshake', title: 'Zero Hidden Charges', desc: 'Complete transparency in all dealings — no surprise fees.' },
                { icon: 'fa-user-tie', title: 'Expert Consultants', desc: '4 certified agents with deep knowledge of Bangalore corridors.' },
                { icon: 'fa-clock', title: 'Quick Closure', desc: 'From search to registration — we handle everything end-to-end.' },
              ].map(w => (
                <div key={w.title} className="d-flex gap-3 mb-4">
                  <div style={{
                    width: 48, height: 48, borderRadius: 8, background: 'var(--tvs-gold-pale)',
                    border: '1.5px solid var(--tvs-gold)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0
                  }}>
                    <i className={`fas ${w.icon}`} style={{ color: 'var(--tvs-gold)', fontSize: 18 }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>{w.title}</div>
                    <div style={{ fontSize: 13.5, color: '#666' }}>{w.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=700&q=80"
                alt="TVS Real Estate team"
                style={{ borderRadius: 'var(--radius)', width: '100%', boxShadow: 'var(--shadow-lg)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="cta-banner">
        <div className="container">
          <h2>Ready to Find Your <span>Dream Property</span>?</h2>
          <p>Speak with our expert consultants today — it's completely free!</p>
          <span className="cta-phone">
            <i className="fas fa-phone-alt me-2" />+91 78291 07669 / +91 97392 08026
          </span>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <a href="tel:+917829107669" className="btn-gold" style={{ padding: '14px 32px', display: 'inline-block', fontSize: 15 }}>
              <i className="fas fa-phone me-2" />Call Now
            </a>
            <a href="https://wa.me/917829107669" target="_blank" rel="noreferrer"
              className="btn-outline-gold" style={{ padding: '14px 32px', display: 'inline-block', fontSize: 15 }}>
              <i className="fab fa-whatsapp me-2" />WhatsApp
            </a>
            <Link to="/contact" className="btn-black" style={{ padding: '14px 32px', display: 'inline-block', fontSize: 15 }}>
              <i className="fas fa-envelope me-2" />Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
