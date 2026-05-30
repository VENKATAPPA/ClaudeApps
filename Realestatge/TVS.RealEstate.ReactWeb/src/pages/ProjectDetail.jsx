import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import EnquiryForm from '../components/EnquiryForm'
import projectsData from '../data/projects.json'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = projectsData.find(p => p.slug === slug)

  if (!project) return <Navigate to="/projects" replace />

  const [activeImg, setActiveImg] = useState(0)
  const images = project.images?.length ? project.images : [project.primaryImage]

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item">
                <Link to="/projects" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Projects</Link>
              </li>
              <li className="breadcrumb-item active">{project.name}</li>
            </ol>
          </nav>
          <h1><span>{project.name}</span></h1>
          <p><i className="fas fa-map-marker-alt me-1" style={{ color: 'var(--tvs-gold)' }} />{project.location}, {project.city}</p>
        </div>
      </section>

      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-8">
            {/* Gallery */}
            <div className="detail-gallery mb-4">
              <img src={images[activeImg]} alt={project.name} className="main-img rounded" />
              {images.length > 1 && (
                <div className="thumbs mt-2">
                  {images.map((img, i) => (
                    <img key={i} src={img} alt={`View ${i + 1}`}
                      className={activeImg === i ? 'active' : ''}
                      onClick={() => setActiveImg(i)} />
                  ))}
                </div>
              )}
            </div>

            {/* Key Details */}
            <div className="detail-meta-grid mb-4">
              <div className="detail-meta-item">
                <i className="fas fa-rupee-sign" />
                <div className="label">Price Range</div>
                <div className="value">{project.minPriceLabel} – {project.maxPriceLabel}</div>
              </div>
              <div className="detail-meta-item">
                <i className="fas fa-home" />
                <div className="label">Configuration</div>
                <div className="value">{project.bhkConfig}</div>
              </div>
              <div className="detail-meta-item">
                <i className="fas fa-building" />
                <div className="label">Total Units</div>
                <div className="value">{project.totalUnits}</div>
              </div>
              <div className="detail-meta-item">
                <i className="fas fa-calendar-alt" />
                <div className="label">Possession</div>
                <div className="value">{new Date(project.possessionDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</div>
              </div>
              <div className="detail-meta-item">
                <i className="fas fa-calendar-check" />
                <div className="label">Launch Date</div>
                <div className="value">{new Date(project.launchDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</div>
              </div>
              <div className="detail-meta-item">
                <i className="fas fa-hard-hat" />
                <div className="label">Status</div>
                <div className="value">{project.status}</div>
              </div>
            </div>

            {/* RERA */}
            {project.isReraRegistered && (
              <div className="mb-4 p-3 rounded" style={{ background: 'rgba(25,135,84,0.07)', border: '1px solid rgba(25,135,84,0.2)' }}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <i className="fas fa-shield-alt" style={{ color: '#198754' }} />
                  <strong style={{ color: '#198754' }}>RERA Registered</strong>
                </div>
                <div style={{ fontSize: 12.5, color: '#555' }}>
                  RERA No: <strong>{project.reraNumber}</strong>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="mb-4">
              <h5 style={{ fontWeight: 700, marginBottom: 12 }}>About the Project</h5>
              <p style={{ color: '#555', lineHeight: 1.8, fontSize: 14 }}>{project.description}</p>
            </div>

            {/* Progress */}
            <div className="mb-4">
              <h5 style={{ fontWeight: 700, marginBottom: 14 }}>Construction Progress</h5>
              <div className="d-flex justify-content-between mb-2" style={{ fontSize: 13 }}>
                <span>Overall Completion</span>
                <strong style={{ color: 'var(--tvs-gold)' }}>{project.completionPercent}%</strong>
              </div>
              <div className="progress" style={{ height: 10 }}>
                <div className="progress-bar" style={{ width: `${project.completionPercent}%` }} />
              </div>
            </div>

            {/* Highlights */}
            {project.highlights?.length > 0 && (
              <div className="mb-4">
                <h5 style={{ fontWeight: 700, marginBottom: 14 }}>Project Highlights</h5>
                <div className="row g-3">
                  {project.highlights.map(h => (
                    <div key={h} className="col-6">
                      <div className="d-flex align-items-center gap-2 p-2 rounded" style={{ background: '#f8f9fa', border: '1px solid #e9ecef' }}>
                        <i className="fas fa-check-circle" style={{ color: 'var(--tvs-gold)' }} />
                        <span style={{ fontSize: 13.5, fontWeight: 500 }}>{h}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities */}
            {project.amenities?.length > 0 && (
              <div className="mb-4">
                <h5 style={{ fontWeight: 700, marginBottom: 14 }}>Amenities</h5>
                {project.amenities.map(a => (
                  <span key={a} className="amenity-tag"><i className="fas fa-check-circle" />{a}</span>
                ))}
              </div>
            )}
          </div>

          {/* Enquiry */}
          <div className="col-lg-4">
            <div style={{ position: 'sticky', top: 90 }}>
              <EnquiryForm propertyTitle={project.name} />
              <div className="mt-3 text-center p-3 rounded" style={{ background: '#f8f9fa', border: '1px solid #e9ecef', fontSize: 13, color: '#666' }}>
                <i className="fas fa-phone-alt me-1" style={{ color: 'var(--tvs-gold)' }} />
                Call us: <a href="tel:+917829107669" style={{ color: 'var(--tvs-black)', fontWeight: 600 }}>+91 78291 07669</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
