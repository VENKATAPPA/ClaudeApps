import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import PropertyCard from '../components/PropertyCard'
import propertiesData from '../data/properties.json'

const BHK_OPTIONS = ['1 RK', '1 BHK', '2 BHK', '3 BHK', '4 BHK', '4+ BHK']
const FURNISHING_OPTIONS = ['Furnished', 'Semi-Furnished', 'Unfurnished']
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Area: Large First', value: 'area_desc' },
]

const TYPE_META = {
  Residential: { label: 'Residential', icon: 'fa-home', desc: 'Find apartments, villas, and independent homes' },
  Commercial: { label: 'Commercial', icon: 'fa-building', desc: 'Office spaces, retail shops, and warehouses' },
  Agricultural: { label: 'Agricultural', icon: 'fa-seedling', desc: 'Agricultural and farm land across Karnataka' },
  Land: { label: 'Plots & Land', icon: 'fa-map', desc: 'Residential and commercial plots' },
}

export default function Listings({ type = 'Residential', listing = 'Buy' }) {
  const [searchParams] = useSearchParams()
  const initQ = searchParams.get('q') || ''
  const initLoc = searchParams.get('loc') || ''

  const [keyword, setKeyword] = useState(initQ)
  const [locality, setLocality] = useState(initLoc)
  const [selectedBhk, setSelectedBhk] = useState([])
  const [selectedFurnishing, setSelectedFurnishing] = useState([])
  const [maxPrice, setMaxPrice] = useState(20000000)
  const [minArea, setMinArea] = useState(0)
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const PER_PAGE = 9

  const meta = TYPE_META[type] || TYPE_META.Residential

  const listingTypeMatch = (p) => {
    if (listing === 'Buy') return p.listingType === 'Buy' || p.listingType === 'Sale'
    return p.listingType === listing
  }

  const filtered = useMemo(() => {
    let result = propertiesData.filter(p => {
      if (p.propertyType !== type && type !== 'Residential') return false
      if (type === 'Residential' && p.propertyType !== 'Residential') return false
      if (!listingTypeMatch(p)) return false
      if (keyword && !p.title.toLowerCase().includes(keyword.toLowerCase()) &&
          !p.locality?.toLowerCase().includes(keyword.toLowerCase())) return false
      if (locality && p.locality !== locality) return false
      if (p.price > maxPrice) return false
      if (p.areaSqft && p.areaSqft < minArea) return false
      if (selectedBhk.length && !selectedBhk.some(b => p.bhk?.includes(b))) return false
      if (selectedFurnishing.length && !selectedFurnishing.includes(p.furnishing)) return false
      return true
    })

    if (sort === 'price_asc') result.sort((a, b) => a.price - b.price)
    else if (sort === 'price_desc') result.sort((a, b) => b.price - a.price)
    else if (sort === 'area_desc') result.sort((a, b) => (b.area || 0) - (a.area || 0))
    else result.sort((a, b) => b.id - a.id)

    return result
  }, [propertiesData, type, listing, keyword, locality, maxPrice, minArea, selectedBhk, selectedFurnishing, sort])

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  const toggleArr = (arr, setArr, val) => {
    setArr(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val])
    setPage(1)
  }

  const clearFilters = () => {
    setKeyword(''); setLocality(''); setSelectedBhk([]); setSelectedFurnishing([])
    setMaxPrice(20000000); setMinArea(0); setPage(1)
  }

  const formatPriceLbl = (v) => {
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)} Cr`
    return `₹${(v / 100000).toFixed(0)} L`
  }

  const localities = [...new Set(propertiesData.map(p => p.locality).filter(Boolean))]

  return (
    <>
      {/* Page Hero */}
      <section className="page-hero">
        <div className="container">
          <nav aria-label="breadcrumb" className="breadcrumb-tvs">
            <ol className="breadcrumb mb-2">
              <li className="breadcrumb-item"><a href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</a></li>
              <li className="breadcrumb-item active">{meta.label} for {listing}</li>
            </ol>
          </nav>
          <h1>
            <i className={`fas ${meta.icon} me-2`} />
            <span>{meta.label}</span> for {listing}
          </h1>
          <p>{meta.desc} in Bangalore</p>
        </div>
      </section>

      <div className="container py-4">
        {/* Keyword search bar */}
        <div className="row mb-3">
          <div className="col">
            <div className="d-flex gap-2">
              <input
                className="form-control"
                placeholder="Search by name, locality..."
                value={keyword}
                onChange={e => { setKeyword(e.target.value); setPage(1) }}
                style={{ borderRadius: 'var(--radius-sm)', border: '1.5px solid #ced4da', fontSize: 14 }}
              />
              <button className="btn-gold" style={{ padding: '0 20px', whiteSpace: 'nowrap' }}>
                <i className="fas fa-search me-1" />Search
              </button>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Filter Sidebar */}
          <div className="col-lg-3">
            <div className="filter-sidebar">
              <div className="filter-sidebar-header">
                <h5><i className="fas fa-filter me-2" />Filters</h5>
                <button onClick={clearFilters}>Clear All</button>
              </div>

              {/* Locality */}
              <div className="filter-group">
                <div className="filter-group-title">Locality</div>
                <select
                  className="form-select"
                  value={locality}
                  onChange={e => { setLocality(e.target.value); setPage(1) }}
                  style={{ fontSize: 13 }}
                >
                  <option value="">All Localities</option>
                  {localities.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>

              {/* Max Price */}
              <div className="filter-group">
                <div className="filter-group-title">Max Price</div>
                <div className="range-val mb-2">{formatPriceLbl(maxPrice)}</div>
                <input
                  type="range"
                  className="w-100"
                  min={1000000}
                  max={50000000}
                  step={500000}
                  value={maxPrice}
                  onChange={e => { setMaxPrice(+e.target.value); setPage(1) }}
                />
                <div className="d-flex justify-content-between" style={{ fontSize: 11, color: '#999' }}>
                  <span>₹10 L</span><span>₹5 Cr</span>
                </div>
              </div>

              {/* BHK — only for residential */}
              {type === 'Residential' && (
                <div className="filter-group">
                  <div className="filter-group-title">BHK Type</div>
                  {BHK_OPTIONS.map(b => (
                    <div key={b} className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`bhk-${b}`}
                        checked={selectedBhk.includes(b)}
                        onChange={() => toggleArr(selectedBhk, setSelectedBhk, b)}
                      />
                      <label className="form-check-label" htmlFor={`bhk-${b}`}>{b}</label>
                    </div>
                  ))}
                </div>
              )}

              {/* Furnishing — for residential */}
              {type === 'Residential' && (
                <div className="filter-group">
                  <div className="filter-group-title">Furnishing</div>
                  {FURNISHING_OPTIONS.map(f => (
                    <div key={f} className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`furn-${f}`}
                        checked={selectedFurnishing.includes(f)}
                        onChange={() => toggleArr(selectedFurnishing, setSelectedFurnishing, f)}
                      />
                      <label className="form-check-label" htmlFor={`furn-${f}`}>{f}</label>
                    </div>
                  ))}
                </div>
              )}

              {/* Min Area */}
              <div className="filter-group">
                <div className="filter-group-title">Min Area</div>
                <div className="range-val mb-2">{minArea.toLocaleString()} sqft</div>
                <input
                  type="range"
                  className="w-100"
                  min={0}
                  max={5000}
                  step={100}
                  value={minArea}
                  onChange={e => { setMinArea(+e.target.value); setPage(1) }}
                />
                <div className="d-flex justify-content-between" style={{ fontSize: 11, color: '#999' }}>
                  <span>0</span><span>5000 sqft</span>
                </div>
              </div>

              <button className="apply-filters-btn" onClick={() => setPage(1)}>
                <i className="fas fa-check me-2" />Apply Filters
              </button>
            </div>
          </div>

          {/* Listings */}
          <div className="col-lg-9">
            <div className="sort-bar">
              <div className="results-count">
                Showing <strong>{filtered.length}</strong> properties
                {locality && <> in <strong>{locality}</strong></>}
              </div>
              <select
                className="form-select"
                value={sort}
                onChange={e => { setSort(e.target.value); setPage(1) }}
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            {paginated.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-search-minus" style={{ fontSize: 48, color: '#ccc', marginBottom: 16, display: 'block' }} />
                <h5>No properties found</h5>
                <p style={{ color: '#999', fontSize: 14 }}>Try adjusting your filters or search terms.</p>
                <button className="btn-gold mt-2" onClick={clearFilters} style={{ padding: '10px 24px' }}>
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="row g-4">
                  {paginated.map(p => (
                    <div key={p.id} className="col-md-6 col-xl-4">
                      <PropertyCard property={p} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav className="mt-5">
                    <ul className="pagination justify-content-center">
                      <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
                        <button className="page-link" onClick={() => setPage(p => p - 1)}>
                          <i className="fas fa-chevron-left" />
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <li key={i} className={`page-item${page === i + 1 ? ' active' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => setPage(i + 1)}
                            style={page === i + 1 ? { background: 'var(--tvs-gold)', borderColor: 'var(--tvs-gold)', color: '#000' } : {}}
                          >
                            {i + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item${page === totalPages ? ' disabled' : ''}`}>
                        <button className="page-link" onClick={() => setPage(p => p + 1)}>
                          <i className="fas fa-chevron-right" />
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
