import { Link } from 'react-router-dom'
import agentsData from '../data/agents.json'

export default function About() {
  const stars = (n) => Array.from({ length: 5 }, (_, i) => (
    <i key={i} className="fas fa-star" style={{ color: i < Math.floor(n) ? 'var(--tvs-gold)' : '#ddd', fontSize: 11 }} />
  ))

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item active">About Us</li>
            </ol>
          </nav>
          <h1><span>About</span> TVS Real Estate</h1>
          <p>Your Smile, Our Life — ನಿಮ್ಮ ನಗು, ನಮ್ಮ ಜೀವನ</p>
        </div>
      </section>

      {/* Story */}
      <section className="section-pad">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="section-divider" />
              <h2 className="section-heading">Our <span>Story</span></h2>
              <p style={{ color: '#555', lineHeight: 1.8, marginBottom: 18 }}>
                TVS Real Estate Consultants was founded with a simple yet powerful mission — to make the dream of
                home ownership a reality for every Bangalore family. Based in Rajarajeshwari Nagar (RR Nagar),
                we have grown to become one of the most trusted real estate consultancies in the city.
              </p>
              <p style={{ color: '#555', lineHeight: 1.8, marginBottom: 18 }}>
                Over the years, we have successfully closed 500+ property transactions spanning residential apartments,
                commercial spaces, agricultural lands, and premium plots across Bangalore and Karnataka.
              </p>
              <p style={{ color: '#555', lineHeight: 1.8, marginBottom: 24 }}>
                Our tagline <strong>"Your Smile, Our Life"</strong> (ನಿಮ್ಮ ನಗು, ನಮ್ಮ ಜೀವನ) reflects our core belief —
                your happiness and satisfaction are our ultimate reward.
              </p>
              <div className="row g-3">
                {[
                  { num: '10+', lbl: 'Years Experience' },
                  { num: '500+', lbl: 'Happy Clients' },
                  { num: '₹50 Cr+', lbl: 'Deals Closed' },
                  { num: '4', lbl: 'Certified Agents' },
                ].map(s => (
                  <div key={s.lbl} className="col-6">
                    <div style={{ padding: '16px', background: 'var(--tvs-gold-pale)', border: '1px solid rgba(201,162,39,0.25)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                      <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--tvs-gold)' }}>{s.num}</div>
                      <div style={{ fontSize: 12.5, color: '#666', marginTop: 2 }}>{s.lbl}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=700&q=80"
                alt="TVS Real Estate office"
                style={{ borderRadius: 'var(--radius)', width: '100%', boxShadow: 'var(--shadow-lg)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="section-pad" style={{ background: 'var(--tvs-gray-100)' }}>
        <div className="container">
          <div className="row g-4">
            {[
              { icon: 'fa-bullseye', title: 'Our Mission', color: 'var(--tvs-gold)',
                text: 'To provide transparent, professional, and client-first real estate services that make property transactions smooth, safe, and satisfying for every client we serve.' },
              { icon: 'fa-eye', title: 'Our Vision', color: '#198754',
                text: 'To be Karnataka\'s most trusted real estate consultancy, known for integrity, innovation, and deep commitment to client happiness.' },
              { icon: 'fa-gem', title: 'Our Values', color: '#0d6efd',
                text: 'Transparency in all dealings. Honesty over commission. Client welfare above all. Respect for every family\'s dream and budget.' },
            ].map(m => (
              <div key={m.title} className="col-md-4">
                <div style={{ background: '#fff', borderRadius: 'var(--radius)', padding: 30, boxShadow: 'var(--shadow-sm)', height: '100%', borderTop: `4px solid ${m.color}` }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: `${m.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <i className={`fas ${m.icon}`} style={{ fontSize: 22, color: m.color }} />
                  </div>
                  <h5 style={{ fontWeight: 700, marginBottom: 12 }}>{m.title}</h5>
                  <p style={{ color: '#666', fontSize: 14, lineHeight: 1.7 }}>{m.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-pad">
        <div className="container">
          <div className="text-center mb-5">
            <div className="section-divider mx-auto" />
            <h2 className="section-heading">Meet Our <span>Team</span></h2>
            <p className="section-subheading">The people behind 500+ successful property transactions</p>
          </div>
          <div className="row g-4 justify-content-center">
            {agentsData.map(agent => (
              <div key={agent.id} className="col-6 col-md-4 col-lg-3">
                <div className="text-center">
                  <img src={agent.photo} alt={agent.name} style={{
                    width: 100, height: 100, borderRadius: '50%', objectFit: 'cover',
                    border: '3px solid var(--tvs-gold)', marginBottom: 12
                  }} />
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{agent.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--tvs-gold)', fontWeight: 600 }}>{agent.specialization}</div>
                  <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>{agent.experience} yrs experience</div>
                  <div className="stars">{stars(agent.rating)} <span style={{ fontSize: 11, color: '#888' }}>{agent.rating}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Details */}
      <section className="section-pad" style={{ background: 'var(--tvs-black)' }}>
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-6">
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>COMPANY DETAILS</div>
              <h3 style={{ color: '#fff', fontWeight: 800, marginBottom: 20 }}>
                TVS Real Estate <span style={{ color: 'var(--tvs-gold)' }}>Consultants</span>
              </h3>
              {[
                { label: 'Brand Ambassador', value: 'Mr. Taranga Vishwa' },
                { label: 'Sister Company', value: 'Edith Film Factory' },
                { label: 'Registered Address', value: 'No 9, 1st Main Road, Sharada Layout, Pattanagere, RR Nagar, Bangalore - 560098' },
                { label: 'Phone', value: '+91 78291 07669 / +91 97392 08026' },
                { label: 'Email', value: 'info@tvsrealestate.com' },
              ].map(d => (
                <div key={d.label} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  <div style={{ minWidth: 150, fontSize: 12.5, color: 'rgba(255,255,255,0.45)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3 }}>{d.label}</div>
                  <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)' }}>{d.value}</div>
                </div>
              ))}
            </div>
            <div className="col-lg-6 text-center">
              <div style={{ fontSize: 48, color: 'var(--tvs-gold)', marginBottom: 16, fontWeight: 800 }}>TVS</div>
              <div style={{ fontSize: 24, color: '#fff', fontWeight: 700, marginBottom: 8 }}>Real Estate Consultants</div>
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', marginBottom: 4 }}>Your Smile, Our Life</div>
              <div style={{ fontSize: 18, color: 'var(--tvs-gold)', marginBottom: 24 }}>ನಿಮ್ಮ ನಗು, ನಮ್ಮ ಜೀವನ</div>
              <div className="d-flex gap-3 justify-content-center flex-wrap">
                <a href="tel:+917829107669" className="btn-gold" style={{ padding: '12px 28px' }}>
                  <i className="fas fa-phone me-2" />Call Us
                </a>
                <Link to="/contact" className="btn-outline-gold" style={{ padding: '12px 28px', display: 'inline-block' }}>
                  <i className="fas fa-envelope me-2" />Write to Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
