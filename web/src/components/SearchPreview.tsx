import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SearchIcon, SparklesIcon, VideoIcon, ClockIcon } from './Icons'
import { useLanguage } from '../context/useLanguage'

export const SearchPreview = () => {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState(t.search.allSpecialties)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchTerm.trim()) {
      params.set('q', searchTerm.trim())
    }
    if (selectedSpecialty && selectedSpecialty !== t.search.allSpecialties && selectedSpecialty !== 'All Specialties') {
      params.set('specialty', selectedSpecialty)
    }
    navigate(`/doctors${params.toString() ? `?${params.toString()}` : ''}`)
  }

  const handleTagClick = (tag: string) => {
    navigate(`/doctors?specialty=${encodeURIComponent(tag)}`)
  }

  return (
    <section id="find-doctors" className="search-section">
      <div className="container">
        <div className="search-card">
          <div className="search-header">
            <div className="search-title-wrap">
              <span className="section-eyebrow">
                <SparklesIcon size={16} />
                <span>{t.search.eyebrow}</span>
              </span>
              <h2 className="search-title">{t.search.title}</h2>
              <p className="search-subtitle">
                {t.search.subtitle}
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
                  placeholder={t.search.placeholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label={t.search.placeholder}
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
                  {t.search.specialtiesList.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-search">
                <SearchIcon size={18} />
                <span>{t.search.searchBtn}</span>
              </button>
            </div>
          </form>

          {/* Quick Tags */}
          <div className="search-tags-row">
            <span className="tags-label">{t.search.popularLabel}</span>
            <div className="tags-list">
              {t.search.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="tag-pill"
                  onClick={() => handleTagClick(tag)}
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
              <span>{t.search.assurance1}</span>
            </div>
            <div className="assurance-item">
              <span className="online-pulse"></span>
              <span>{t.search.assurance2}</span>
            </div>
            <div className="assurance-item">
              <ClockIcon size={16} />
              <span>{t.search.assurance3}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
