import { Link } from 'react-router-dom'
import {
  SearchIcon,
  VideoIcon,
  ShieldCheckIcon,
  StarIcon,
  ClockIcon,
  CheckCircleIcon,
  PrescriptionIcon,
  ArrowRightIcon,
  StethoscopeIcon,
  LogoIcon,
} from './Icons'
import { useLanguage } from '../context/useLanguage'

export const Hero = () => {
  const { t } = useLanguage()

  return (
    <section id="home" className="hero-section">
      <div className="container hero-container">
        {/* Left Column: Headline and CTAs */}
        <div className="hero-content">
          <div className="hero-badge">
            <span className="live-indicator"></span>
            <span className="badge-text">{t.hero.badgeText}</span>
          </div>

          <h1 className="hero-title">
            {t.hero.titlePart1}{' '}
            <span className="gradient-text">{t.hero.titleHighlight}</span>
          </h1>

          <p className="hero-subtitle">
            {t.hero.subtitle}
          </p>

          <div className="hero-cta-group">
            <Link to="/doctors" className="btn btn-primary btn-lg">
              <SearchIcon size={20} />
              <span>{t.hero.ctaFind}</span>
              <ArrowRightIcon size={18} />
            </Link>
            <a href="#how-it-works" className="btn btn-secondary btn-lg">
              <VideoIcon size={20} />
              <span>{t.hero.ctaHow}</span>
            </a>
          </div>

          {/* Trust Highlights */}
          <div className="hero-trust-bar">
            <div className="trust-item">
              <div className="trust-icon-wrap">
                <StarIcon size={16} className="text-amber-500" />
              </div>
              <div className="trust-text">
                <strong>{t.hero.ratingNum}</strong>
                <span>{t.hero.ratingSub}</span>
              </div>
            </div>

            <div className="trust-divider"></div>

            <div className="trust-item">
              <div className="trust-icon-wrap">
                <ShieldCheckIcon size={18} className="text-teal-600" />
              </div>
              <div className="trust-text">
                <strong>{t.hero.hipaaTitle}</strong>
                <span>{t.hero.hipaaSub}</span>
              </div>
            </div>

            <div className="trust-divider"></div>

            <div className="trust-item">
              <div className="trust-icon-wrap">
                <ClockIcon size={16} className="text-sky-600" />
              </div>
              <div className="trust-text">
                <strong>{t.hero.waitTitle}</strong>
                <span>{t.hero.waitSub}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Platform Services Showcase Card (No Featured Doctor) */}
        <div className="hero-visual">
          <div className="hero-card-stack">
            <div className="doctor-card service-showcase-card">
              <div className="service-card-header">
                <div className="service-brand-icon">
                  <LogoIcon size={32} />
                </div>
                <div className="service-header-text">
                  <div className="service-title-row">
                    <h3 className="doctor-name">{t.hero.showcaseTitle}</h3>
                    <span className="verified-badge">
                      <CheckCircleIcon size={14} />
                      <span>{t.hero.showcaseTag}</span>
                    </span>
                  </div>
                  <p className="service-status-text">
                    <span className="avatar-status-dot inline-dot"></span>
                    <span>{t.hero.showcaseStatus}</span>
                  </p>
                </div>
              </div>

              {/* Core Healthcare Service Capabilities */}
              <div className="service-features-grid">
                <div className="service-feature-item">
                  <div className="feature-icon-box bg-teal-light text-teal">
                    <VideoIcon size={18} />
                  </div>
                  <div className="feature-details">
                    <div className="feature-heading-row">
                      <strong className="feature-title">{t.hero.serviceVideoTitle}</strong>
                      <span className="feature-badge">{t.hero.serviceVideoBadge}</span>
                    </div>
                    <p className="feature-desc">{t.hero.serviceVideoDesc}</p>
                  </div>
                </div>

                <div className="service-feature-item">
                  <div className="feature-icon-box bg-sky-light text-sky">
                    <StethoscopeIcon size={18} />
                  </div>
                  <div className="feature-details">
                    <div className="feature-heading-row">
                      <strong className="feature-title">{t.hero.serviceSpecialistTitle}</strong>
                      <span className="feature-badge">{t.hero.serviceSpecialistBadge}</span>
                    </div>
                    <p className="feature-desc">{t.hero.serviceSpecialistDesc}</p>
                  </div>
                </div>

                <div className="service-feature-item">
                  <div className="feature-icon-box bg-teal-light text-teal">
                    <PrescriptionIcon size={18} />
                  </div>
                  <div className="feature-details">
                    <div className="feature-heading-row">
                      <strong className="feature-title">{t.hero.serviceRxTitle}</strong>
                      <span className="feature-badge">{t.hero.serviceRxBadge}</span>
                    </div>
                    <p className="feature-desc">{t.hero.serviceRxDesc}</p>
                  </div>
                </div>

                <div className="service-feature-item">
                  <div className="feature-icon-box bg-sky-light text-sky">
                    <ShieldCheckIcon size={18} />
                  </div>
                  <div className="feature-details">
                    <div className="feature-heading-row">
                      <strong className="feature-title">{t.hero.serviceRecordsTitle}</strong>
                      <span className="feature-badge">{t.hero.serviceRecordsBadge}</span>
                    </div>
                    <p className="feature-desc">{t.hero.serviceRecordsDesc}</p>
                  </div>
                </div>
              </div>

              {/* Consultation Room Security & Gateway Link */}
              <div className="consult-session-preview">
                <div className="session-status-row">
                  <div className="pulse-signal">
                    <span className="pulse-dot"></span>
                    <span className="session-text">Encrypted 256-Bit SSL Session</span>
                  </div>
                  <span className="session-codec">1080p HD Ready</span>
                </div>

                <Link to="/doctors" className="btn btn-primary btn-block">
                  <ArrowRightIcon size={18} />
                  <span>{t.hero.showcaseCta}</span>
                </Link>
              </div>
            </div>

            {/* Floating Trust Pill 1 */}
            <div className="floating-badge badge-top-right">
              <div className="float-icon-bubble bg-teal-light">
                <PrescriptionIcon size={18} className="text-teal" />
              </div>
              <div className="float-badge-text">
                <span className="float-title">{t.hero.floatRxTitle}</span>
                <span className="float-subtitle">{t.hero.floatRxSub}</span>
              </div>
            </div>

            {/* Floating Trust Pill 2 */}
            <div className="floating-badge badge-bottom-left">
              <div className="float-icon-bubble bg-sky-light">
                <ShieldCheckIcon size={18} className="text-sky" />
              </div>
              <div className="float-badge-text">
                <span className="float-title">{t.hero.floatSecurityTitle}</span>
                <span className="float-subtitle">{t.hero.floatSecuritySub}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
