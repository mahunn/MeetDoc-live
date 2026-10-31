import { useState, useMemo } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import {
  SearchIcon,
  StarIcon,
  ClockIcon,
  CheckCircleIcon,
  VideoIcon,
  LockIcon,
  SparklesIcon,
  CloseIcon,
  ArrowRightIcon,
} from '../components/Icons'
import { MOCK_DOCTORS } from '../data/mockDoctors'
import type { Doctor } from '../types/doctor'
import { useLanguage } from '../context/useLanguage'

export const DoctorsPage = () => {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedSpecialty = searchParams.get('specialty') || 'all'
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedAvailability, setSelectedAvailability] = useState<'all' | 'today' | 'online'>('all')
  const [selectedGender, setSelectedGender] = useState<'all' | 'female' | 'male'>('all')

  // Booking prompt modal state
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null)

  // Filtered doctors list
  const filteredDoctors = useMemo(() => {
    return MOCK_DOCTORS.filter((doc) => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase()
        const matchesName = doc.name.toLowerCase().includes(query) || doc.nameBn.includes(query)
        const matchesSpec = doc.specialty.toLowerCase().includes(query) || doc.specialtyBn.includes(query)
        const matchesAffil = doc.affiliation.toLowerCase().includes(query) || doc.affiliationBn.includes(query)
        const matchesAbout = doc.about.toLowerCase().includes(query) || doc.aboutBn.includes(query)
        if (!matchesName && !matchesSpec && !matchesAffil && !matchesAbout) {
          return false
        }
      }

      // Specialty
      if (selectedSpecialty !== 'all') {
        const cleanSelected = selectedSpecialty.toLowerCase()
        const matchesSpec =
          doc.specialty.toLowerCase().includes(cleanSelected) ||
          cleanSelected.includes(doc.specialty.toLowerCase())
        if (!matchesSpec) return false
      }

      // Availability
      if (selectedAvailability === 'online' && !doc.isOnline) {
        return false
      }
      if (
        selectedAvailability === 'today' &&
        !doc.nextAvailable.toLowerCase().includes('today') &&
        !doc.nextAvailable.toLowerCase().includes('online')
      ) {
        return false
      }

      // Gender
      if (selectedGender !== 'all' && doc.gender !== selectedGender) {
        return false
      }

      return true
    })
  }, [searchTerm, selectedSpecialty, selectedAvailability, selectedGender])

  const handleResetFilters = () => {
    setSearchTerm('')
    setSelectedAvailability('all')
    setSelectedGender('all')
    setSearchParams({})
  }

  const handleOpenBooking = (doc: Doctor) => {
    setBookingDoctor(doc)
  }

  const handleProceedToLogin = () => {
    if (bookingDoctor) {
      navigate(`/login?redirect=/doctors&book=${bookingDoctor.id}`)
    } else {
      navigate('/login')
    }
  }

  return (
    <div className="doctors-directory-page">
      {/* Page Header */}
      <section className="directory-header-section">
        <div className="container">
          <div className="directory-header-content text-center">
            <span className="section-eyebrow">
              <SparklesIcon size={16} />
              <span>{t.doctorsPage.eyebrow}</span>
            </span>
            <h1 className="section-heading">{t.doctorsPage.title}</h1>
            <p className="section-subheading">
              {t.doctorsPage.subtitle}
            </p>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="directory-toolbar-card">
            {/* Top row: search bar */}
            <div className="toolbar-search-row">
              <div className="input-with-icon flex-grow">
                <SearchIcon size={20} className="input-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder={t.doctorsPage.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label={t.doctorsPage.searchPlaceholder}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="input-clear-btn"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search input"
                  >
                    <CloseIcon size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Pills / Selectors */}
            <div className="toolbar-filters-row">
              {/* Specialty Selector */}
              <div className="filter-group">
                <label className="filter-label">{t.doctorsPage.filterSpecialty}:</label>
                <select
                  className="filter-select"
                  value={selectedSpecialty}
                  onChange={(e) => {
                    const newParams = new URLSearchParams(searchParams)
                    if (e.target.value === 'all') {
                      newParams.delete('specialty')
                    } else {
                      newParams.set('specialty', e.target.value)
                    }
                    setSearchParams(newParams)
                  }}
                  aria-label={t.doctorsPage.filterSpecialty}
                >
                  <option value="all">{t.doctorsPage.allSpecialties}</option>
                  <option value="Primary Care">Primary Care</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="Mental Health">Mental Health</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Women’s Health">Women’s Health</option>
                  <option value="Urgent Care">Urgent Care</option>
                  <option value="Neurology">Neurology</option>
                </select>
              </div>

              {/* Availability Filter */}
              <div className="filter-group">
                <label className="filter-label">{t.doctorsPage.filterAvailability}:</label>
                <div className="filter-button-group">
                  <button
                    type="button"
                    className={`filter-btn-pill ${selectedAvailability === 'all' ? 'active' : ''}`}
                    onClick={() => setSelectedAvailability('all')}
                  >
                    {t.doctorsPage.availAll}
                  </button>
                  <button
                    type="button"
                    className={`filter-btn-pill ${selectedAvailability === 'today' ? 'active' : ''}`}
                    onClick={() => setSelectedAvailability('today')}
                  >
                    {t.doctorsPage.availToday}
                  </button>
                  <button
                    type="button"
                    className={`filter-btn-pill ${selectedAvailability === 'online' ? 'active' : ''}`}
                    onClick={() => setSelectedAvailability('online')}
                  >
                    <span className="inline-dot"></span>
                    <span>{t.doctorsPage.availOnline}</span>
                  </button>
                </div>
              </div>

              {/* Gender Filter */}
              <div className="filter-group">
                <label className="filter-label">{t.doctorsPage.filterGender}:</label>
                <select
                  className="filter-select"
                  value={selectedGender}
                  onChange={(e) => setSelectedGender(e.target.value as 'all' | 'female' | 'male')}
                  aria-label={t.doctorsPage.filterGender}
                >
                  <option value="all">{t.doctorsPage.genderAll}</option>
                  <option value="female">{t.doctorsPage.genderFemale}</option>
                  <option value="male">{t.doctorsPage.genderMale}</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Doctor Listings Grid */}
      <section className="directory-results-section">
        <div className="container">
          <div className="results-header-bar">
            <span className="results-counter">
              {t.doctorsPage.resultsCount(filteredDoctors.length)}
            </span>
            {(searchTerm || selectedSpecialty !== 'all' || selectedAvailability !== 'all' || selectedGender !== 'all') && (
              <button
                type="button"
                className="btn-text-action"
                onClick={handleResetFilters}
              >
                {t.doctorsPage.resetFilters}
              </button>
            )}
          </div>

          {filteredDoctors.length > 0 ? (
            <div className="doctors-grid">
              {filteredDoctors.map((doc) => {
                const docName = language === 'bn' ? doc.nameBn : doc.name
                const docSpecialty = language === 'bn' ? doc.specialtyBn : doc.specialty
                const docAffiliation = language === 'bn' ? doc.affiliationBn : doc.affiliation
                const docNextSlot = language === 'bn' ? doc.nextAvailableBn : doc.nextAvailable
                const docLanguages = language === 'bn' ? doc.languagesBn : doc.languages
                const docAbout = language === 'bn' ? doc.aboutBn : doc.about

                const initials = doc.name
                  .replace('Dr. ', '')
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)

                return (
                  <article key={doc.id} className="doctor-profile-card">
                    {/* Card Top: Avatar, Status, Meta */}
                    <div className="doctor-card-top-row">
                      <div className="doctor-avatar-box">
                        <div className="doctor-avatar-circle">
                          <span>{initials}</span>
                        </div>
                        <span
                          className={`doctor-status-badge ${doc.isOnline ? 'online' : 'offline'}`}
                          title={doc.isOnline ? t.doctorsPage.onlineNow : t.doctorsPage.offline}
                        ></span>
                      </div>

                      <div className="doctor-info-col">
                        <div className="doctor-name-badge-row">
                          <h2 className="doctor-card-name">{docName}</h2>
                          <span className="verified-pill" title="Verified License & Credentials">
                            <CheckCircleIcon size={14} />
                            <span>{t.doctorsPage.verifiedBadge}</span>
                          </span>
                        </div>
                        <span className="doctor-degrees">{doc.degrees}</span>
                        <p className="doctor-specialty-line">{docSpecialty}</p>
                        <p className="doctor-affiliation-line">{docAffiliation}</p>
                      </div>
                    </div>

                    {/* Middle: Bio snippet & Spoken Languages */}
                    <p className="doctor-bio-snippet">{docAbout}</p>

                    <div className="doctor-tags-row">
                      <span className="tag-label">{t.doctorsPage.languagesLabel}:</span>
                      <div className="languages-pills">
                        {docLanguages.map((langItem) => (
                          <span key={langItem} className="lang-mini-badge">
                            {langItem}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Highlights Strip */}
                    <div className="doctor-metrics-strip">
                      <div className="metric-col">
                        <span className="metric-strip-label">Rating</span>
                        <div className="metric-strip-val">
                          <StarIcon size={15} className="star-gold" />
                          <strong>{doc.rating}</strong>
                          <span className="metric-sub-val">({doc.reviewCount})</span>
                        </div>
                      </div>

                      <div className="metric-col">
                        <span className="metric-strip-label">Experience</span>
                        <span className="metric-strip-val font-semibold">
                          {doc.experienceYears}+ {t.doctorsPage.yearsExp}
                        </span>
                      </div>

                      <div className="metric-col">
                        <span className="metric-strip-label">{t.doctorsPage.feeLabel}</span>
                        <span className="metric-strip-val fee-val">
                          {doc.currency}{doc.consultationFee}
                        </span>
                      </div>
                    </div>

                    {/* Card Bottom: Slot & Book CTA */}
                    <div className="doctor-card-action-row">
                      <div className="next-slot-info">
                        <ClockIcon size={16} className="text-teal" />
                        <div className="next-slot-text">
                          <span className="slot-label">{t.doctorsPage.nextAvailable}:</span>
                          <strong className="slot-val">{docNextSlot}</strong>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Link
                          to={`/doctors/${doc.id}`}
                          className="btn btn-secondary"
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                        >
                          {language === 'bn' ? 'প্রোফাইল ও স্লট' : 'View Profile & Slots'}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-primary btn-book"
                          onClick={() => handleOpenBooking(doc)}
                          aria-label={`${t.doctorsPage.bookBtn} with ${docName}`}
                        >
                          <VideoIcon size={16} />
                          <span>{t.doctorsPage.bookBtn}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="empty-results-box">
              <div className="empty-icon-wrap">
                <SearchIcon size={32} />
              </div>
              <h3 className="empty-title">{t.doctorsPage.noResultsTitle}</h3>
              <p className="empty-desc">{t.doctorsPage.noResultsDesc}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetFilters}
              >
                {t.doctorsPage.resetFilters}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Modal: Login Required to Book Appointment */}
      {bookingDoctor && (
        <div
          className="auth-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={() => setBookingDoctor(null)}
        >
          <div
            className="auth-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="auth-modal-close"
              onClick={() => setBookingDoctor(null)}
              aria-label={t.doctorsPage.cancelBtn}
            >
              <CloseIcon size={20} />
            </button>

            <div className="auth-modal-icon-wrap bg-sky-light text-sky">
              <LockIcon size={28} />
            </div>

            <h3 id="booking-modal-title" className="auth-modal-title">
              {t.doctorsPage.loginToBookTitle}
            </h3>

            <p className="auth-modal-desc">
              {t.doctorsPage.loginToBookDesc}
            </p>

            <div className="selected-doctor-summary-box">
              <div className="doc-summary-name">
                {language === 'bn' ? bookingDoctor.nameBn : bookingDoctor.name}
              </div>
              <div className="doc-summary-spec">
                {language === 'bn' ? bookingDoctor.specialtyBn : bookingDoctor.specialty} • {bookingDoctor.currency}{bookingDoctor.consultationFee}
              </div>
            </div>

            <div className="auth-modal-actions gap-3">
              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={handleProceedToLogin}
              >
                <span>{t.doctorsPage.loginToBookBtn}</span>
                <ArrowRightIcon size={16} />
              </button>
              <button
                type="button"
                className="btn btn-ghost w-full"
                onClick={() => setBookingDoctor(null)}
              >
                {t.doctorsPage.cancelBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
