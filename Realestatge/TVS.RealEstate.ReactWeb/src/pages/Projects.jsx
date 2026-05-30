import { Link } from 'react-router-dom'
import projectsData from '../data/projects.json'

export default function Projects() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item active">New Projects</li>
            </ol>
          </nav>
          <h1><i className="fas fa-city me-2" /><span>New Projects</span></h1>
          <p>RERA registered developer projects with guaranteed quality</p>
        </div>
      </section>

      <div className="container section-pad">
        <div className="text-center mb-5">
          <div className="section-divider mx-auto" />
          <h2 className="section-heading">Featured <span>Projects</span></h2>
          <p className="section-subheading">Premium residential and commercial projects by top developers in Bangalore</p>
        </div>

        <div className="row g-4">
          {projectsData.map(proj => (
            <div key={proj.id} className="col-md-6 col-lg-4">
              <div className="project-card">
                <div className="img-wrap">
                  <img src={proj.primaryImage} alt={proj.name} loading="lazy" />
                  <span className="badge-proj">{proj.status}</span>
                </div>
                <div className="card-body">
                  {proj.isReraRegistered && (
                    <span className="badge-rera mb-2 d-inline-flex">
                      <i className="fas fa-shield-alt me-1" />RERA Registered
                    </span>
                  )}
                  <div className="proj-name">{proj.name}</div>
                  <div className="proj-dev">{proj.developer}</div>
                  <div className="proj-location">
                    <i className="fas fa-map-marker-alt" />{proj.location}, {proj.city}
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="proj-price">{proj.minPriceLabel} – {proj.maxPriceLabel}</div>
                    <small style={{ color: '#888', fontSize: 12 }}>{proj.bhkConfig}</small>
                  </div>
                  <div className="d-flex gap-3 mb-3 text-center" style={{ background: '#f8f9fa', borderRadius: 8, padding: '10px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{proj.totalUnits}</div>
                      <div style={{ fontSize: 11, color: '#888' }}>Total Units</div>
                    </div>
                    <div style={{ flex: 1, borderLeft: '1px solid #e9ecef' }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{proj.completionPercent}%</div>
                      <div style={{ fontSize: 11, color: '#888' }}>Complete</div>
                    </div>
                    <div style={{ flex: 1, borderLeft: '1px solid #e9ecef' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--tvs-gold)' }}>
                        {new Date(proj.possessionDate).getFullYear()}
                      </div>
                      <div style={{ fontSize: 11, color: '#888' }}>Possession</div>
                    </div>
                  </div>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-1" style={{ fontSize: 12, color: '#888' }}>
                      <span>Construction Progress</span>
                      <span>{proj.completionPercent}%</span>
                    </div>
                    <div className="progress">
                      <div className="progress-bar" style={{ width: `${proj.completionPercent}%` }} />
                    </div>
                  </div>
                  <div className="mb-3">
                    {proj.highlights?.slice(0, 3).map(h => (
                      <span key={h} className="amenity-tag" style={{ fontSize: 11, padding: '3px 8px', margin: '2px' }}>
                        <i className="fas fa-check" />{h}
                      </span>
                    ))}
                  </div>
                  <Link
                    to={`/projects/${proj.slug}`}
                    className="btn-gold d-block text-center"
                    style={{ padding: '10px', fontSize: 14 }}
                  >
                    View Project Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-5 p-4 rounded text-center" style={{
          background: 'linear-gradient(135deg, var(--tvs-black), var(--tvs-black-light))',
          border: '1px solid rgba(201,162,39,0.25)'
        }}>
          <h4 style={{ color: '#fff', fontWeight: 700, marginBottom: 10 }}>
            Looking for <span style={{ color: 'var(--tvs-gold)' }}>Pre-Launch Deals</span>?
          </h4>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, marginBottom: 20 }}>
            Register your interest today and get exclusive pre-launch pricing and floor plan choices.
          </p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <a href="tel:+917829107669" className="btn-gold" style={{ padding: '12px 28px' }}>
              <i className="fas fa-phone me-2" />Call Now
            </a>
            <Link to="/contact" className="btn-outline-gold" style={{ padding: '12px 28px', display: 'inline-block' }}>
              <i className="fas fa-envelope me-2" />Register Interest
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
