import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <>
      {/* Topbar */}
      <div className="tvs-topbar d-none d-md-block">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <i className="fas fa-map-marker-alt me-1" />
              No 9, 1st Main Road, Sharada Layout, Pattanagere, RR Nagar, Bangalore - 560098
            </div>
            <div>
              <i className="fas fa-phone me-1" />
              <a href="tel:+917829107669">+91 78291 07669</a>
              <span className="divider">|</span>
              <a href="tel:+919739208026">+91 97392 08026</a>
              <span className="divider">|</span>
              <i className="fas fa-envelope me-1" />
              <a href="mailto:info@tvsrealestate.com">info@tvsrealestate.com</a>
            </div>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className={`tvs-navbar navbar navbar-expand-lg${scrolled ? ' shadow-lg' : ''}`}>
        <div className="container">
          <Link to="/" className="navbar-brand">
            <img
              src="/LogoTvs.png"
              alt="TVS Real Estate Consultants"
              className="navbar-logo"
            />
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#tvsNav"
            aria-controls="tvsNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="tvsNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-1">
              <li className="nav-item">
                <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end>
                  Home
                </NavLink>
              </li>

              <li className="nav-item dropdown">
                <button
                  className="nav-link dropdown-toggle"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Properties
                </button>
                <ul className="dropdown-menu">
                  <li>
                    <Link to="/properties/buy" className="dropdown-item">
                      <i className="fas fa-home me-2 text-gold" />Buy / Residential
                    </Link>
                  </li>
                  <li>
                    <Link to="/properties/rent" className="dropdown-item">
                      <i className="fas fa-key me-2 text-gold" />Rent
                    </Link>
                  </li>
                  <li>
                    <Link to="/properties/commercial" className="dropdown-item">
                      <i className="fas fa-building me-2 text-gold" />Commercial
                    </Link>
                  </li>
                  <li>
                    <Link to="/properties/agricultural" className="dropdown-item">
                      <i className="fas fa-leaf me-2 text-gold" />Agricultural
                    </Link>
                  </li>
                  <li>
                    <Link to="/properties/plots" className="dropdown-item">
                      <i className="fas fa-map me-2 text-gold" />Plots & Land
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="nav-item">
                <NavLink to="/projects" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  New Projects
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/agents" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  Agents
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/emi-calculator" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  EMI Calculator
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  About
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink to="/contact" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  Contact
                </NavLink>
              </li>
              <li className="nav-item ms-2">
                <button className="btn-post nav-link" onClick={() => navigate('/post-property')}>
                  <i className="fas fa-plus me-1" />Post Property <span className="badge bg-danger ms-1" style={{ fontSize: '9px', verticalAlign: 'middle' }}>FREE</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  )
}
