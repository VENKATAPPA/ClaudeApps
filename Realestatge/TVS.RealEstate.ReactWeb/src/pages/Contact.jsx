import { useState } from 'react'

export default function Contact() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => { setLoading(false); setSubmitted(true) }, 900)
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item active">Contact</li>
            </ol>
          </nav>
          <h1><i className="fas fa-envelope me-2" /><span>Contact</span> Us</h1>
          <p>We're here to help — reach out any time!</p>
        </div>
      </section>

      <div className="container section-pad">
        <div className="row g-5">
          {/* Contact Info */}
          <div className="col-lg-4">
            <div className="section-divider" />
            <h3 style={{ fontWeight: 700, marginBottom: 8 }}>Get In <span style={{ color: 'var(--tvs-gold)' }}>Touch</span></h3>
            <p style={{ color: '#666', fontSize: 14, marginBottom: 28 }}>
              Have a property question? Need a consultation? We respond within 30 minutes.
            </p>

            {[
              { icon: 'fa-map-marker-alt', title: 'Office Address',
                content: 'No 9, 1st Main Road, Sharada Layout, Pattanagere, Rajarajeshwari Nagar, Bangalore - 560098' },
              { icon: 'fa-phone-alt', title: 'Call Us',
                content: '+91 78291 07669\n+91 97392 08026' },
              { icon: 'fa-envelope', title: 'Email',
                content: 'info@tvsrealestate.com' },
              { icon: 'fa-clock', title: 'Working Hours',
                content: 'Mon – Sat: 9:00 AM – 7:00 PM\nSun: 10:00 AM – 4:00 PM' },
            ].map(c => (
              <div key={c.title} className="d-flex gap-3 mb-4">
                <div style={{
                  width: 44, height: 44, borderRadius: 8, background: 'var(--tvs-gold-pale)',
                  border: '1.5px solid var(--tvs-gold)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0
                }}>
                  <i className={`fas ${c.icon}`} style={{ color: 'var(--tvs-gold)', fontSize: 16 }} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{c.title}</div>
                  <div style={{ fontSize: 13.5, color: '#666', whiteSpace: 'pre-line' }}>{c.content}</div>
                </div>
              </div>
            ))}

            <div className="p-3 rounded mt-2" style={{ background: 'linear-gradient(135deg, var(--tvs-black), #1a1200)', border: '1px solid rgba(201,162,39,0.2)' }}>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 10 }}>Quick Connect</div>
              <div className="d-flex gap-2">
                <a href="tel:+917829107669" className="btn-gold" style={{ flex: 1, padding: '10px', textAlign: 'center', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <i className="fas fa-phone" />Call
                </a>
                <a href="https://wa.me/917829107669" target="_blank" rel="noreferrer"
                  style={{ flex: 1, background: '#25D366', color: '#fff', padding: '10px', textAlign: 'center', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <i className="fab fa-whatsapp" />WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="col-lg-8">
            {submitted ? (
              <div className="text-center py-5">
                <div style={{ fontSize: 60, color: 'var(--tvs-gold)', marginBottom: 16 }}><i className="fas fa-check-circle" /></div>
                <h4 style={{ fontWeight: 700, marginBottom: 8 }}>Thank You, {form.name}!</h4>
                <p style={{ color: '#666' }}>Your message has been received. We'll get back to you within 30 minutes.</p>
                <button className="btn-gold mt-3" style={{ padding: '10px 28px' }} onClick={() => setSubmitted(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
                <div style={{ background: 'var(--tvs-black)', padding: '20px 24px', borderBottom: '3px solid var(--tvs-gold)' }}>
                  <h5 style={{ color: '#fff', fontWeight: 700, margin: 0 }}>
                    <i className="fas fa-paper-plane me-2" />Send Us a Message
                  </h5>
                </div>
                <div style={{ padding: '28px 24px' }}>
                  <form onSubmit={submit}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label" style={{ fontWeight: 600, fontSize: 13 }}>Full Name *</label>
                        <input className="form-control" name="name" value={form.name} onChange={handle}
                          placeholder="Your full name" required style={{ fontSize: 14 }} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" style={{ fontWeight: 600, fontSize: 13 }}>Phone *</label>
                        <input className="form-control" name="phone" value={form.phone} onChange={handle}
                          placeholder="+91 XXXXX XXXXX" type="tel" required style={{ fontSize: 14 }} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" style={{ fontWeight: 600, fontSize: 13 }}>Email</label>
                        <input className="form-control" name="email" value={form.email} onChange={handle}
                          placeholder="your@email.com" type="email" style={{ fontSize: 14 }} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" style={{ fontWeight: 600, fontSize: 13 }}>Subject</label>
                        <select className="form-select" name="subject" value={form.subject} onChange={handle} style={{ fontSize: 14 }}>
                          <option value="">Select Subject</option>
                          <option>Buy Property</option>
                          <option>Sell Property</option>
                          <option>Rent Property</option>
                          <option>Investment Query</option>
                          <option>New Project Enquiry</option>
                          <option>General Query</option>
                        </select>
                      </div>
                      <div className="col-12">
                        <label className="form-label" style={{ fontWeight: 600, fontSize: 13 }}>Message *</label>
                        <textarea className="form-control" name="message" value={form.message} onChange={handle}
                          placeholder="Tell us how we can help you..." rows={5} required
                          style={{ fontSize: 14, resize: 'none' }} />
                      </div>
                      <div className="col-12">
                        <button type="submit" className="btn-gold" style={{ padding: '13px 36px', fontSize: 15 }} disabled={loading}>
                          {loading
                            ? <><i className="fas fa-spinner fa-spin me-2" />Sending…</>
                            : <><i className="fas fa-paper-plane me-2" />Send Message</>
                          }
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
