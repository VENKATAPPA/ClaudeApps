import { useState } from 'react'

const STEPS = ['Property Type', 'Property Details', 'Owner Info', 'Done']

export default function PostProperty() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    propertyType: '', listingType: 'Buy', locality: '', address: '', bhk: '',
    area: '', price: '', furnishing: '', description: '', amenities: [],
    ownerName: '', ownerPhone: '', ownerEmail: '', ownerType: 'Owner',
  })

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const toggleAmenity = (a) => setForm(f => ({
    ...f,
    amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a]
  }))

  const next = () => setStep(s => Math.min(s + 1, 3))
  const prev = () => setStep(s => Math.max(s - 1, 0))

  const AMENITIES = ['Lift', 'Parking', 'Security', 'Power Backup', 'Gym', 'Swimming Pool',
    'Club House', 'Children Play Area', 'Garden', 'CCTV', 'Gated Community', 'Intercom']

  const LOCALITIES = ['RR Nagar', 'JP Nagar', 'Koramangala', 'Indiranagar', 'HSR Layout',
    'Whitefield', 'Electronic City', 'Hebbal', 'Yelahanka', 'BTM Layout', 'Bannerghatta Road',
    'Marathahalli', 'Sarjapur Road', 'Kengeri', 'Mysore Road']

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item active">Post Property</li>
            </ol>
          </nav>
          <h1><i className="fas fa-plus-circle me-2" /><span>Post Your</span> Property</h1>
          <p>List your property for free and reach thousands of buyers & renters</p>
        </div>
      </section>

      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Stepper */}
            <div className="d-flex align-items-center gap-0 mb-5">
              {STEPS.map((s, i) => (
                <div key={s} style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13,
                      background: i <= step ? 'var(--tvs-gold)' : '#e9ecef',
                      color: i <= step ? 'var(--tvs-black)' : '#999',
                      flexShrink: 0
                    }}>
                      {i < step ? <i className="fas fa-check" /> : i + 1}
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: i === step ? 700 : 400, color: i <= step ? 'var(--tvs-black)' : '#999', whiteSpace: 'nowrap' }}>
                      {s}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div style={{ flex: 1, height: 2, background: i < step ? 'var(--tvs-gold)' : '#e9ecef', margin: '0 8px' }} />
                  )}
                </div>
              ))}
            </div>

            {step === 3 ? (
              /* Success */
              <div className="text-center py-5">
                <div style={{ fontSize: 64, color: 'var(--tvs-gold)', marginBottom: 20 }}><i className="fas fa-check-circle" /></div>
                <h3 style={{ fontWeight: 700, marginBottom: 10 }}>Property Listed Successfully!</h3>
                <p style={{ color: '#666', marginBottom: 24 }}>
                  Thank you, <strong>{form.ownerName}</strong>! Our team will review your listing and
                  contact you at <strong>{form.ownerPhone}</strong> within 2 hours to verify details.
                </p>
                <div className="p-4 rounded mb-4" style={{ background: '#f8f9fa', border: '1px solid #e9ecef', textAlign: 'left', display: 'inline-block' }}>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>What happens next?</div>
                  {['Our agent will call to verify property details', 'Site visit will be arranged within 48 hours',
                    'Professional photos will be taken', 'Listing will go live within 24 hours of verification'].map((t, i) => (
                    <div key={i} className="d-flex align-items-center gap-2 mb-2">
                      <i className="fas fa-check-circle" style={{ color: 'var(--tvs-gold)', fontSize: 14 }} />
                      <span style={{ fontSize: 13.5, color: '#555' }}>{t}</span>
                    </div>
                  ))}
                </div>
                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <a href="tel:+917829107669" className="btn-gold" style={{ padding: '12px 28px' }}>
                    <i className="fas fa-phone me-2" />Call Us Now
                  </a>
                  <button className="btn-outline-gold" style={{ padding: '12px 28px' }} onClick={() => { setStep(0); setForm({ propertyType: '', listingType: 'Buy', locality: '', address: '', bhk: '', area: '', price: '', furnishing: '', description: '', amenities: [], ownerName: '', ownerPhone: '', ownerEmail: '', ownerType: 'Owner' }) }}>
                    Post Another
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ background: '#fff', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
                <div style={{ background: 'var(--tvs-black)', padding: '18px 24px', borderBottom: '3px solid var(--tvs-gold)' }}>
                  <h5 style={{ color: '#fff', margin: 0, fontWeight: 700 }}>
                    Step {step + 1}: {STEPS[step]}
                  </h5>
                </div>
                <div style={{ padding: '28px 24px' }}>

                  {/* Step 0: Property Type */}
                  {step === 0 && (
                    <div>
                      <div className="mb-4">
                        <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, display: 'block' }}>Listing Type *</label>
                        <div className="d-flex gap-3 flex-wrap">
                          {['Buy', 'Rent'].map(lt => (
                            <label key={lt} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '10px 20px', border: `2px solid ${form.listingType === lt ? 'var(--tvs-gold)' : '#ced4da'}`, borderRadius: 'var(--radius-sm)', background: form.listingType === lt ? 'var(--tvs-gold-pale)' : '#fff', fontWeight: form.listingType === lt ? 700 : 400 }}>
                              <input type="radio" name="listingType" value={lt} checked={form.listingType === lt} onChange={handle} />
                              {lt === 'Buy' ? 'For Sale / Buy' : 'For Rent'}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="mb-4">
                        <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, display: 'block' }}>Property Type *</label>
                        <div className="row g-3">
                          {[
                            { val: 'Residential', icon: 'fa-home', label: 'Residential' },
                            { val: 'Commercial', icon: 'fa-building', label: 'Commercial' },
                            { val: 'Agricultural', icon: 'fa-seedling', label: 'Agricultural' },
                            { val: 'Land', icon: 'fa-map', label: 'Plot / Land' },
                          ].map(t => (
                            <div key={t.val} className="col-6 col-md-3">
                              <label style={{
                                display: 'block', textAlign: 'center', padding: '20px 10px', cursor: 'pointer',
                                border: `2px solid ${form.propertyType === t.val ? 'var(--tvs-gold)' : '#e9ecef'}`,
                                borderRadius: 'var(--radius-sm)', background: form.propertyType === t.val ? 'var(--tvs-gold-pale)' : '#f8f9fa'
                              }}>
                                <input type="radio" name="propertyType" value={t.val} checked={form.propertyType === t.val} onChange={handle} style={{ display: 'none' }} />
                                <i className={`fas ${t.icon}`} style={{ fontSize: 28, color: form.propertyType === t.val ? 'var(--tvs-gold)' : '#999', display: 'block', marginBottom: 8 }} />
                                <span style={{ fontSize: 13.5, fontWeight: form.propertyType === t.val ? 700 : 400 }}>{t.label}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="mb-4">
                        <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Locality *</label>
                        <select className="form-select" name="locality" value={form.locality} onChange={handle} style={{ fontSize: 14 }}>
                          <option value="">Select Locality in Bangalore</option>
                          {LOCALITIES.map(l => <option key={l}>{l}</option>)}
                        </select>
                      </div>
                      <div className="mb-2">
                        <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Full Address</label>
                        <textarea className="form-control" name="address" value={form.address} onChange={handle}
                          rows={2} placeholder="House/Flat No, Street, Area, Bangalore" style={{ fontSize: 14, resize: 'none' }} />
                      </div>
                    </div>
                  )}

                  {/* Step 1: Property Details */}
                  {step === 1 && (
                    <div>
                      <div className="row g-3 mb-3">
                        {form.propertyType === 'Residential' && (
                          <div className="col-md-6">
                            <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>BHK Configuration</label>
                            <select className="form-select" name="bhk" value={form.bhk} onChange={handle} style={{ fontSize: 14 }}>
                              <option value="">Select BHK</option>
                              {['1 RK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '4+ BHK'].map(b => <option key={b}>{b}</option>)}
                            </select>
                          </div>
                        )}
                        <div className="col-md-6">
                          <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Area (sqft / acres)</label>
                          <input className="form-control" name="area" value={form.area} onChange={handle}
                            placeholder="e.g. 1200" style={{ fontSize: 14 }} />
                        </div>
                        <div className="col-md-6">
                          <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>
                            Price (₹){form.listingType === 'Rent' ? '/month' : ''}
                          </label>
                          <input className="form-control" name="price" value={form.price} onChange={handle}
                            placeholder="e.g. 5500000" type="number" style={{ fontSize: 14 }} />
                        </div>
                        {form.propertyType === 'Residential' && (
                          <div className="col-md-6">
                            <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Furnishing Status</label>
                            <select className="form-select" name="furnishing" value={form.furnishing} onChange={handle} style={{ fontSize: 14 }}>
                              <option value="">Select</option>
                              {['Furnished', 'Semi-Furnished', 'Unfurnished'].map(f => <option key={f}>{f}</option>)}
                            </select>
                          </div>
                        )}
                      </div>
                      <div className="mb-3">
                        <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Property Description</label>
                        <textarea className="form-control" name="description" value={form.description} onChange={handle}
                          rows={4} placeholder="Describe your property — highlights, nearby landmarks, unique features..."
                          style={{ fontSize: 14, resize: 'none' }} />
                      </div>
                      <div>
                        <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, display: 'block' }}>Amenities Available</label>
                        <div className="row g-2">
                          {AMENITIES.map(a => (
                            <div key={a} className="col-6 col-md-4">
                              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                                <input type="checkbox" checked={form.amenities.includes(a)} onChange={() => toggleAmenity(a)} />
                                {a}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Owner Info */}
                  {step === 2 && (
                    <div>
                      <div className="mb-4">
                        <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 10, display: 'block' }}>You Are *</label>
                        <div className="d-flex gap-3 flex-wrap">
                          {['Owner', 'Broker/Agent', 'Builder', 'Associate'].map(ot => (
                            <label key={ot} style={{
                              display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '8px 18px',
                              border: `2px solid ${form.ownerType === ot ? 'var(--tvs-gold)' : '#ced4da'}`,
                              borderRadius: 'var(--radius-sm)', background: form.ownerType === ot ? 'var(--tvs-gold-pale)' : '#fff',
                              fontWeight: form.ownerType === ot ? 700 : 400, fontSize: 13.5
                            }}>
                              <input type="radio" name="ownerType" value={ot} checked={form.ownerType === ot} onChange={handle} />
                              {ot}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Full Name *</label>
                          <input className="form-control" name="ownerName" value={form.ownerName} onChange={handle}
                            placeholder="Your full name" required style={{ fontSize: 14 }} />
                        </div>
                        <div className="col-md-6">
                          <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Mobile Number *</label>
                          <input className="form-control" name="ownerPhone" value={form.ownerPhone} onChange={handle}
                            placeholder="+91 XXXXX XXXXX" type="tel" required style={{ fontSize: 14 }} />
                        </div>
                        <div className="col-12">
                          <label style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, display: 'block' }}>Email Address</label>
                          <input className="form-control" name="ownerEmail" value={form.ownerEmail} onChange={handle}
                            placeholder="your@email.com" type="email" style={{ fontSize: 14 }} />
                        </div>
                      </div>
                      <div className="mt-4 p-3 rounded" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <i className="fas fa-shield-alt" style={{ color: 'var(--tvs-gold)' }} />
                          <strong style={{ fontSize: 13.5 }}>Your information is secure</strong>
                        </div>
                        <p style={{ fontSize: 12.5, color: '#666', margin: 0 }}>
                          We never share your personal details with third parties. Your contact info is only used to verify and list your property.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Navigation */}
                  <div className="d-flex justify-content-between mt-4 pt-3" style={{ borderTop: '1px solid #e9ecef' }}>
                    {step > 0 ? (
                      <button className="btn-outline-gold" style={{ padding: '10px 24px' }} onClick={prev}>
                        <i className="fas fa-arrow-left me-2" />Back
                      </button>
                    ) : <div />}
                    <button
                      className="btn-gold"
                      style={{ padding: '10px 28px' }}
                      onClick={() => {
                        if (step === 2) { next() }
                        else next()
                      }}
                      disabled={
                        (step === 0 && (!form.propertyType || !form.locality)) ||
                        (step === 2 && (!form.ownerName || !form.ownerPhone))
                      }
                    >
                      {step === 2 ? <><i className="fas fa-check me-2" />Submit Listing</> : <>Next Step <i className="fas fa-arrow-right ms-2" /></>}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Benefits */}
            {step < 3 && (
              <div className="row g-3 mt-4">
                {[
                  { icon: 'fa-tag', txt: 'Free Listing — No Cost' },
                  { icon: 'fa-users', txt: '1000+ Monthly Visitors' },
                  { icon: 'fa-bolt', txt: 'Live in 24 Hours' },
                  { icon: 'fa-headset', txt: 'Dedicated Agent Support' },
                ].map(b => (
                  <div key={b.txt} className="col-6 col-md-3">
                    <div className="text-center p-3 rounded" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
                      <i className={`fas ${b.icon}`} style={{ color: 'var(--tvs-gold)', fontSize: 20, marginBottom: 8, display: 'block' }} />
                      <div style={{ fontSize: 12.5, fontWeight: 600 }}>{b.txt}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
