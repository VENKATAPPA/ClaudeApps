import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'

function calcEMI(principal, rate, tenure) {
  const r = rate / 12 / 100
  if (r === 0) return principal / (tenure * 12)
  const n = tenure * 12
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

export default function EMICalculator() {
  const [loanAmount, setLoanAmount] = useState(5000000)
  const [interest, setInterest] = useState(8.5)
  const [tenure, setTenure] = useState(20)

  const emi = useMemo(() => calcEMI(loanAmount, interest, tenure), [loanAmount, interest, tenure])
  const totalPayable = emi * tenure * 12
  const totalInterest = totalPayable - loanAmount

  const fmt = (v) => {
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`
    if (v >= 100000) return `₹${(v / 100000).toFixed(1)} L`
    return `₹${Math.round(v).toLocaleString('en-IN')}`
  }

  const principalPct = Math.round((loanAmount / totalPayable) * 100)
  const interestPct = 100 - principalPct

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item active">EMI Calculator</li>
            </ol>
          </nav>
          <h1><i className="fas fa-calculator me-2" /><span>Home Loan</span> EMI Calculator</h1>
          <p>Plan your home loan smartly with our interactive EMI calculator</p>
        </div>
      </section>

      <div className="container section-pad">
        <div className="row g-4 justify-content-center">
          <div className="col-lg-8">
            <div className="emi-calc-card">
              <div className="emi-calc-header">
                <h4><i className="fas fa-calculator me-2" />Calculate Your Monthly EMI</h4>
              </div>
              <div className="p-4">
                <div className="row g-5">
                  {/* Sliders */}
                  <div className="col-md-7">
                    {/* Loan Amount */}
                    <div className="mb-4">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <label style={{ fontWeight: 700, fontSize: 14 }}>Loan Amount</label>
                        <div style={{ background: 'var(--tvs-gold-pale)', border: '1px solid var(--tvs-gold)', padding: '4px 14px', borderRadius: 4, fontWeight: 700, fontSize: 14, color: 'var(--tvs-black)' }}>
                          {fmt(loanAmount)}
                        </div>
                      </div>
                      <input type="range" className="w-100" min={500000} max={50000000} step={100000}
                        value={loanAmount} onChange={e => setLoanAmount(+e.target.value)} />
                      <div className="d-flex justify-content-between" style={{ fontSize: 11, color: '#999' }}>
                        <span>₹5 L</span><span>₹5 Cr</span>
                      </div>
                    </div>

                    {/* Interest Rate */}
                    <div className="mb-4">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <label style={{ fontWeight: 700, fontSize: 14 }}>Interest Rate (p.a.)</label>
                        <div style={{ background: 'var(--tvs-gold-pale)', border: '1px solid var(--tvs-gold)', padding: '4px 14px', borderRadius: 4, fontWeight: 700, fontSize: 14, color: 'var(--tvs-black)' }}>
                          {interest}%
                        </div>
                      </div>
                      <input type="range" className="w-100" min={6} max={15} step={0.1}
                        value={interest} onChange={e => setInterest(+e.target.value)} />
                      <div className="d-flex justify-content-between" style={{ fontSize: 11, color: '#999' }}>
                        <span>6%</span><span>15%</span>
                      </div>
                    </div>

                    {/* Tenure */}
                    <div className="mb-4">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <label style={{ fontWeight: 700, fontSize: 14 }}>Loan Tenure</label>
                        <div style={{ background: 'var(--tvs-gold-pale)', border: '1px solid var(--tvs-gold)', padding: '4px 14px', borderRadius: 4, fontWeight: 700, fontSize: 14, color: 'var(--tvs-black)' }}>
                          {tenure} Years
                        </div>
                      </div>
                      <input type="range" className="w-100" min={1} max={30} step={1}
                        value={tenure} onChange={e => setTenure(+e.target.value)} />
                      <div className="d-flex justify-content-between" style={{ fontSize: 11, color: '#999' }}>
                        <span>1 Yr</span><span>30 Yrs</span>
                      </div>
                    </div>

                    {/* Manual inputs */}
                    <div className="row g-2">
                      <div className="col-4">
                        <label style={{ fontSize: 12, fontWeight: 600, color: '#666' }}>Amount (₹)</label>
                        <input type="number" className="form-control form-control-sm"
                          value={loanAmount} onChange={e => setLoanAmount(+e.target.value)}
                          style={{ fontSize: 13 }} />
                      </div>
                      <div className="col-4">
                        <label style={{ fontSize: 12, fontWeight: 600, color: '#666' }}>Rate (%)</label>
                        <input type="number" className="form-control form-control-sm"
                          value={interest} onChange={e => setInterest(+e.target.value)}
                          step={0.1} style={{ fontSize: 13 }} />
                      </div>
                      <div className="col-4">
                        <label style={{ fontSize: 12, fontWeight: 600, color: '#666' }}>Years</label>
                        <input type="number" className="form-control form-control-sm"
                          value={tenure} onChange={e => setTenure(+e.target.value)}
                          style={{ fontSize: 13 }} />
                      </div>
                    </div>
                  </div>

                  {/* Results */}
                  <div className="col-md-5">
                    <div className="emi-result-box mb-3">
                      <div className="emi-label">Monthly EMI</div>
                      <div className="emi-amount">{fmt(emi)}</div>
                      <div className="emi-note">per month for {tenure} years</div>
                    </div>

                    <div className="emi-breakdown mb-3">
                      <div className="emi-breakdown-item">
                        <div className="val">{fmt(loanAmount)}</div>
                        <div className="lbl">Principal</div>
                      </div>
                      <div className="emi-breakdown-item interest">
                        <div className="val">{fmt(totalInterest)}</div>
                        <div className="lbl">Total Interest</div>
                      </div>
                    </div>

                    <div className="p-3 rounded mb-3" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
                      <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                        <span>Total Payable</span>
                        <strong>{fmt(totalPayable)}</strong>
                      </div>
                      {/* Simple pie */}
                      <div className="mb-2">
                        <div className="progress" style={{ height: 12, borderRadius: 6 }}>
                          <div className="progress-bar" style={{ width: `${principalPct}%`, background: 'var(--tvs-black)' }}
                            title={`Principal ${principalPct}%`} />
                          <div className="progress-bar" style={{ width: `${interestPct}%`, background: 'var(--tvs-gold)' }}
                            title={`Interest ${interestPct}%`} />
                        </div>
                      </div>
                      <div className="d-flex gap-3" style={{ fontSize: 11 }}>
                        <span><span style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--tvs-black)', borderRadius: 2, marginRight: 4 }} />Principal {principalPct}%</span>
                        <span><span style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--tvs-gold)', borderRadius: 2, marginRight: 4 }} />Interest {interestPct}%</span>
                      </div>
                    </div>

                    <a href="tel:+917829107669" className="btn-gold d-block text-center" style={{ padding: '12px' }}>
                      <i className="fas fa-phone me-2" />Talk to Loan Expert
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="row g-4 mt-3">
          <div className="col-12 text-center mb-2">
            <h4 style={{ fontWeight: 700 }}>Home Loan <span style={{ color: 'var(--tvs-gold)' }}>Tips</span></h4>
          </div>
          {[
            { icon: 'fa-percent', title: 'Compare Rates', desc: 'Compare home loan interest rates from multiple banks before deciding. Even 0.5% difference saves lakhs over 20 years.' },
            { icon: 'fa-file-alt', title: 'Keep Documents Ready', desc: 'Income proof, ITR, Form 16, bank statements, property documents — keep them ready for faster loan approval.' },
            { icon: 'fa-piggy-bank', title: 'Make Prepayments', desc: 'Periodic prepayments reduce your principal faster and save significant interest over the loan tenure.' },
            { icon: 'fa-shield-alt', title: 'Get Loan Insurance', desc: 'Protect your family with a home loan insurance that covers EMI in case of job loss or disability.' },
          ].map(tip => (
            <div key={tip.title} className="col-md-6 col-lg-3">
              <div className="service-card">
                <div className="service-icon"><i className={`fas ${tip.icon}`} /></div>
                <h5>{tip.title}</h5>
                <p>{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-4">
          <Link to="/properties/buy" className="btn-gold" style={{ padding: '12px 32px', display: 'inline-block' }}>
            <i className="fas fa-home me-2" />Browse Properties
          </Link>
        </div>
      </div>
    </>
  )
}
