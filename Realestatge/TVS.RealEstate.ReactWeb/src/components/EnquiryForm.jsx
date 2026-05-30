import { useState } from 'react'

export default function EnquiryForm({ propertyTitle = '', propertyId = null }) {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', message: `I am interested in this property. Please contact me.`,
    budget: '', timeline: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 900)
  }

  if (submitted) {
    return (
      <div className="enquiry-card">
        <div className="enquiry-card-header">
          <h5><i className="fas fa-check-circle me-2" />Enquiry Sent!</h5>
          <p>We'll reach out to you shortly.</p>
        </div>
        <div className="enquiry-card-body text-center py-4">
          <div style={{ fontSize: 48, color: 'var(--tvs-gold)', marginBottom: 12 }}>
            <i className="fas fa-thumbs-up" />
          </div>
          <p className="fw-600 mb-1">Thank you, {form.name}!</p>
          <p style={{ fontSize: 13, color: '#666' }}>
            Our agent will call you on <strong>{form.phone}</strong> within 30 minutes.
          </p>
          <div className="d-flex gap-2 justify-content-center mt-3">
            <a href={`tel:+917829107669`} className="btn-gold" style={{ padding: '8px 20px', fontSize: 13 }}>
              <i className="fas fa-phone me-1" />Call Now
            </a>
            <a href={`https://wa.me/917829107669`} target="_blank" rel="noreferrer"
              className="btn-black" style={{ padding: '8px 20px', fontSize: 13 }}>
              <i className="fab fa-whatsapp me-1" />WhatsApp
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="enquiry-card">
      <div className="enquiry-card-header">
        <h5><i className="fas fa-paper-plane me-2" />Send Enquiry</h5>
        <p>Get a free callback from our property expert</p>
      </div>
      <div className="enquiry-card-body">
        {propertyTitle && (
          <div className="mb-3 p-2 rounded" style={{ background: 'var(--tvs-gold-pale)', border: '1px solid rgba(201,162,39,0.3)', fontSize: 13 }}>
            <i className="fas fa-home me-2 text-gold" /><strong>{propertyTitle}</strong>
          </div>
        )}
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Full Name *</label>
            <input
              className="form-control"
              name="name"
              value={form.name}
              onChange={handle}
              placeholder="Your full name"
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Mobile Number *</label>
            <input
              className="form-control"
              name="phone"
              value={form.phone}
              onChange={handle}
              placeholder="+91 XXXXX XXXXX"
              type="tel"
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              className="form-control"
              name="email"
              value={form.email}
              onChange={handle}
              placeholder="your@email.com"
              type="email"
            />
          </div>
          <div className="row g-2 mb-3">
            <div className="col-6">
              <label className="form-label">Budget Range</label>
              <select className="form-select" name="budget" value={form.budget} onChange={handle}>
                <option value="">Any</option>
                <option>Under ₹30 L</option>
                <option>₹30L – ₹60L</option>
                <option>₹60L – ₹1 Cr</option>
                <option>₹1 Cr – ₹2 Cr</option>
                <option>Above ₹2 Cr</option>
              </select>
            </div>
            <div className="col-6">
              <label className="form-label">Timeline</label>
              <select className="form-select" name="timeline" value={form.timeline} onChange={handle}>
                <option value="">Any</option>
                <option>Immediately</option>
                <option>Within 3 months</option>
                <option>3–6 months</option>
                <option>6+ months</option>
              </select>
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label">Message</label>
            <textarea
              className="form-control"
              name="message"
              value={form.message}
              onChange={handle}
              rows={3}
              style={{ resize: 'none' }}
            />
          </div>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading
              ? <><i className="fas fa-spinner fa-spin me-2" />Sending…</>
              : <><i className="fas fa-paper-plane me-2" />Send Enquiry</>
            }
          </button>
        </form>
        <div className="text-center mt-3" style={{ fontSize: 12, color: '#999' }}>
          <i className="fas fa-lock me-1" />Your information is safe with us. No spam.
        </div>
      </div>
    </div>
  )
}
