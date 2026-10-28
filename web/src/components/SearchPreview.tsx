import { useState } from 'react'
import { SearchIcon, SparklesIcon, VideoIcon, ClockIcon } from './Icons'

const POPULAR_TAGS = [
  'General Physician',
  'Urgent Care',
  'Pediatrics',
  'Dermatology',
  'Mental Health',
  'Cardiology',
  'Prescription Refill',
  'Flu & Cough',
]

const SPECIALTY_OPTIONS = [
  'All Specialties',
  'Family Medicine & Primary Care',
  'Pediatrics (Child Health)',
  'Dermatology & Skin Care',
  'Mental Health & Therapy',
  'Cardiology & Heart Health',
  'Women’s Health & OB-GYN',
  'Allergy & Immunology',
  'Neurology',
]

export const SearchPreview = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('All Specialties')
  const [message, setMessage] = useState<string | null>(null)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(
      `Searching for "${searchTerm || selectedSpecialty}". Real-time doctor directory and Supabase query filters will connect here!`
    )
    setTimeout(() => {
      setMessage(null)
    }, 4500)
  }

  return (
    <section id="find-doctors" className="search-section">
      <div className="container">
        <div className="search-card">
          <div className="search-header">
            <div className="search-title-wrap">
              <span className="section-eyebrow">
                <SparklesIcon size={16} />
                <span>Instant Provider Directory</span>
              </span>
              <h2 className="search-title">Find the Right Doctor For Your Needs</h2>
              <p className="search-subtitle">
                Search over 1,200 licensed specialists by condition, symptom, or specialty.
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-group">
              <div className="input-with-icon flex-grow">
                <SearchIcon size={20} className="input-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="e.g. Fever, persistent cough, dermatologist, headache..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search conditions, symptoms, or doctor names"
                />
              </div>

              <div className="input-divider"></div>

              <div className="select-with-icon">
                <select
                  className="search-select"
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  aria-label="Filter by specialty"
                >
                  {SPECIALTY_OPTIONS.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-search">
                <SearchIcon size={18} />
                <span>Find Doctors</span>
              </button>
            </div>
          </form>

          {message && (
            <div className="search-feedback animate-fadeIn" role="status">
              <ClockIcon size={18} />
              <span>{message}</span>
            </div>
          )}

          {/* Quick Tags */}
          <div className="search-tags-row">
            <span className="tags-label">Popular Searches:</span>
            <div className="tags-list">
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="tag-pill"
                  onClick={() => setSearchTerm(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Assurance Badges */}
          <div className="search-assurances">
            <div className="assurance-item">
              <VideoIcon size={16} />
              <span>Instant On-Demand Visits Available</span>
            </div>
            <div className="assurance-item">
              <span className="online-pulse"></span>
              <span>340+ Doctors Online Now</span>
            </div>
            <div className="assurance-item">
              <ClockIcon size={16} />
              <span>Same-Day Prescriptions</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
