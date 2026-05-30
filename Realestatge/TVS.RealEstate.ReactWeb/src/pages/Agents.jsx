import agentsData from '../data/agents.json'

export default function Agents() {
  const stars = (n) => Array.from({ length: 5 }, (_, i) => (
    <i key={i} className="fas fa-star" style={{ color: i < Math.floor(n) ? 'var(--tvs-gold)' : '#ddd', fontSize: 12 }} />
  ))

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item active">Our Agents</li>
            </ol>
          </nav>
          <h1><i className="fas fa-users me-2" /><span>Our Expert</span> Consultants</h1>
          <p>Certified real estate professionals with deep Bangalore market knowledge</p>
        </div>
      </section>

      <div className="container section-pad">
        <div className="text-center mb-5">
          <div className="section-divider mx-auto" />
          <h2 className="section-heading">Meet Our <span>Team</span></h2>
          <p className="section-subheading">Passionate property consultants committed to finding your perfect match</p>
        </div>

        <div className="row g-4">
          {agentsData.map(agent => (
            <div key={agent.id} className="col-md-6 col-lg-3">
              <div className="agent-card">
                <div className="agent-card-header">
                  <img src={agent.photo} alt={agent.name} />
                  <div className="agent-name">{agent.name}</div>
                  <div className="agent-spec">{agent.specialization}</div>
                  <div className="agent-agency">{agent.agencyName}</div>
                </div>
                <div className="agent-card-body">
                  <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
                    <div className="rating">{stars(agent.rating)}</div>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{agent.rating}</span>
                    {agent.isVerified && (
                      <span className="badge-verify"><i className="fas fa-check me-1" />Verified</span>
                    )}
                  </div>
                  <div className="stat-mini">
                    <div className="s">
                      <div className="n">{agent.totalDeals}</div>
                      <div className="l">Deals</div>
                    </div>
                    <div className="s">
                      <div className="n">{agent.totalListings}</div>
                      <div className="l">Listings</div>
                    </div>
                    <div className="s">
                      <div className="n">{agent.experience}+</div>
                      <div className="l">Years</div>
                    </div>
                  </div>
                  <div className="areas mb-2">
                    <i className="fas fa-map-marker-alt me-1" style={{ color: 'var(--tvs-gold)' }} />
                    {agent.areas?.slice(0, 3).join(', ')}
                  </div>
                  <p style={{ fontSize: 12.5, color: '#666', marginBottom: 12, lineHeight: 1.6 }}>
                    {agent.bio?.substring(0, 100)}...
                  </p>
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 12 }}>
                    <i className="fas fa-comments me-1" />
                    {agent.languages?.join(' • ')}
                  </div>
                  <div className="contact-btns">
                    <a href={`tel:${agent.phone}`} className="btn-call">
                      <i className="fas fa-phone" />Call
                    </a>
                    <a href={`https://wa.me/${agent.whatsapp}`} target="_blank" rel="noreferrer" className="btn-wa">
                      <i className="fab fa-whatsapp" />WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Why our agents */}
        <div className="mt-5 p-5 rounded" style={{ background: 'linear-gradient(135deg, var(--tvs-black), #1a1200)', border: '1px solid rgba(201,162,39,0.2)' }}>
          <div className="row g-4 text-center">
            <div className="col-12 mb-2">
              <h4 style={{ color: '#fff', fontWeight: 700 }}>Why Trust Our <span style={{ color: 'var(--tvs-gold)' }}>Agents</span>?</h4>
            </div>
            {[
              { icon: 'fa-certificate', title: 'Licensed & Certified', desc: 'All agents hold valid KA/REA licenses' },
              { icon: 'fa-map-marked-alt', title: 'Local Experts', desc: 'Deep knowledge of Bangalore neighborhoods' },
              { icon: 'fa-handshake', title: 'Transparent Dealings', desc: 'No hidden charges, honest advice always' },
              { icon: 'fa-clock', title: '30-Min Response', desc: 'Quick callbacks on all enquiries' },
            ].map(w => (
              <div key={w.title} className="col-6 col-md-3">
                <div className="service-icon mx-auto mb-3">
                  <i className={`fas ${w.icon}`} />
                </div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: 14 }}>{w.title}</div>
                <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>{w.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
