import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="tvs-footer">
      <div className="footer-top">
        <div className="container">
          <div className="row g-5">
            {/* Brand */}
            <div className="col-lg-4">
              <div className="footer-brand mb-4">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <img src="/LogoTvs.png" alt="TVS Real Estate" style={{ height: 56, width: 56, objectFit: 'contain', borderRadius: 8 }} />
                  <div>
                    <div className="brand-name">TVS Real Estate</div>
                    <div className="tagline">YOUR SMILE, OUR LIFE</div>
                    <div className="tagline-kannada">ನಿಮ್ಮ ನಗು, ನಮ್ಮ ಜೀವನ</div>
                  </div>
                </div>
              </div>
              <p>
                TVS Real Estate Consultants is Bangalore's trusted property partner. With a decade of experience,
                we help families find their dream homes and investors maximize returns across residential, commercial,
                agricultural, and land segments.
              </p>
              <div className="social-links">
                <a href="#"><i className="fab fa-facebook-f" /></a>
                <a href="#"><i className="fab fa-instagram" /></a>
                <a href="#"><i className="fab fa-youtube" /></a>
                <a href="#"><i className="fab fa-whatsapp" /></a>
                <a href="#"><i className="fab fa-linkedin-in" /></a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="col-6 col-lg-2">
              <h6 className="footer-h">Properties</h6>
              <ul className="footer-links ps-0">
                <li><Link to="/properties/buy">Buy / Residential</Link></li>
                <li><Link to="/properties/rent">Rent</Link></li>
                <li><Link to="/properties/commercial">Commercial</Link></li>
                <li><Link to="/properties/agricultural">Agricultural</Link></li>
                <li><Link to="/properties/plots">Plots & Land</Link></li>
                <li><Link to="/projects">New Projects</Link></li>
              </ul>
            </div>

            <div className="col-6 col-lg-2">
              <h6 className="footer-h">Quick Links</h6>
              <ul className="footer-links ps-0">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/about">About Us</Link></li>
                <li><Link to="/agents">Our Agents</Link></li>
                <li><Link to="/emi-calculator">EMI Calculator</Link></li>
                <li><Link to="/post-property">Post Property</Link></li>
                <li><Link to="/contact">Contact Us</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div className="col-lg-4">
              <h6 className="footer-h">Get In Touch</h6>
              <div className="footer-contact-item">
                <i className="fas fa-map-marker-alt" />
                <span>No 9, 1st Main Road, Sharada Layout, Pattanagere, Rajarajeshwari Nagar, Bangalore - 560098</span>
              </div>
              <div className="footer-contact-item">
                <i className="fas fa-phone-alt" />
                <div>
                  <a href="tel:+917829107669" style={{ color: 'rgba(255,255,255,0.7)' }}>+91 78291 07669</a><br />
                  <a href="tel:+919739208026" style={{ color: 'rgba(255,255,255,0.7)' }}>+91 97392 08026</a>
                </div>
              </div>
              <div className="footer-contact-item">
                <i className="fas fa-envelope" />
                <a href="mailto:info@tvsrealestate.com" style={{ color: 'rgba(255,255,255,0.7)' }}>info@tvsrealestate.com</a>
              </div>
              <div className="footer-contact-item">
                <i className="fab fa-whatsapp" />
                <a href="https://wa.me/917829107669" target="_blank" rel="noreferrer" style={{ color: 'rgba(255,255,255,0.7)' }}>
                  WhatsApp Us
                </a>
              </div>
              <div className="mt-3" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
                <strong style={{ color: 'rgba(255,255,255,0.6)' }}>Sister Company:</strong> Edith Film Factory<br />
                <strong style={{ color: 'rgba(255,255,255,0.6)' }}>Brand Ambassador:</strong> Mr. Taranga Vishwa
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              &copy; {new Date().getFullYear()} TVS Real Estate Consultants. All rights reserved.
            </div>
            <div className="d-flex gap-3">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Use</a>
              <a href="#">Disclaimer</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
