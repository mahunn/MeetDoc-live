import {
  SearchIcon,
  VideoIcon,
  ShieldCheckIcon,
  StarIcon,
  ClockIcon,
  HeartPulseIcon,
  CheckCircleIcon,
  PrescriptionIcon,
  ArrowRightIcon,
} from './Icons'

export const Hero = () => {
  return (
    <section id="home" className="hero-section">
      <div className="container hero-container">
        {/* Left Column: Headline and CTAs */}
        <div className="hero-content">
          <div className="hero-badge">
            <span className="live-indicator"></span>
            <span className="badge-text">24/7 Virtual Consultations Available Now</span>
          </div>

          <h1 className="hero-title">
            Compassionate, Expert Healthcare{' '}
            <span className="gradient-text">At Your Fingertips.</span>
          </h1>

          <p className="hero-subtitle">
            Skip the waiting room. Connect with verified, board-certified doctors in under
            15 minutes via secure HD video or audio. Get diagnoses, personalized treatment plans,
            and digital prescriptions sent to your local pharmacy.
          </p>

          <div className="hero-cta-group">
            <a href="#find-doctors" className="btn btn-primary btn-lg">
              <SearchIcon size={20} />
              <span>Find a Doctor</span>
              <ArrowRightIcon size={18} />
            </a>
            <a href="#how-it-works" className="btn btn-secondary btn-lg">
              <VideoIcon size={20} />
              <span>See How It Works</span>
            </a>
          </div>

          {/* Trust Highlights */}
          <div className="hero-trust-bar">
            <div className="trust-item">
              <div className="trust-icon-wrap">
                <StarIcon size={16} className="text-amber-500" />
              </div>
              <div className="trust-text">
                <strong>4.9 / 5 Rating</strong>
                <span>from 28,000+ patients</span>
              </div>
            </div>

            <div className="trust-divider"></div>

            <div className="trust-item">
              <div className="trust-icon-wrap">
                <ShieldCheckIcon size={18} className="text-teal-600" />
              </div>
              <div className="trust-text">
                <strong>HIPAA Compliant</strong>
                <span>Bank-grade 256-bit encryption</span>
              </div>
            </div>

            <div className="trust-divider"></div>

            <div className="trust-item">
              <div className="trust-icon-wrap">
                <ClockIcon size={16} className="text-sky-600" />
              </div>
              <div className="trust-text">
                <strong>&lt; 15 Min Wait</strong>
                <span>Average on-demand connect</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: High-end Interactive Doctor & Consult Card Visual */}
        <div className="hero-visual">
          <div className="hero-card-stack">
            {/* Main Doctor Teleconsultation Card */}
            <div className="doctor-card">
              <div className="doctor-card-header">
                <div className="doctor-avatar-wrap">
                  <div className="doctor-avatar">
                    <span className="doctor-initials">SC</span>
                  </div>
                  <span className="avatar-status-dot" title="Online and accepting patients"></span>
                </div>
                <div className="doctor-meta">
                  <div className="doctor-name-row">
                    <h3 className="doctor-name">Dr. Sarah Chen, MD</h3>
                    <span className="verified-badge" title="Board-Certified & License Verified">
                      <CheckCircleIcon size={14} />
                      <span>Verified</span>
                    </span>
                  </div>
                  <p className="doctor-specialty">Internal Medicine &amp; Primary Care</p>
                  <p className="doctor-credentials">Johns Hopkins Medicine • 14 yrs experience</p>
                </div>
              </div>

              <div className="doctor-card-metrics">
                <div className="metric-box">
                  <span className="metric-label">Rating</span>
                  <span className="metric-value">
                    <StarIcon size={14} className="star-gold" />
                    <strong>4.98</strong>
                    <span className="metric-sub">(420+)</span>
                  </span>
                </div>
                <div className="metric-box">
                  <span className="metric-label">Next Available</span>
                  <span className="metric-value text-teal">
                    <ClockIcon size={14} />
                    <strong>In 6 mins</strong>
                  </span>
                </div>
                <div className="metric-box">
                  <span className="metric-label">Consult Type</span>
                  <span className="metric-value">
                    <VideoIcon size={14} />
                    <strong>Video / Audio</strong>
                  </span>
                </div>
              </div>

              {/* Live Session Simulation Preview */}
              <div className="consult-session-preview">
                <div className="session-status-row">
                  <div className="pulse-signal">
                    <span className="pulse-dot"></span>
                    <span className="session-text">Encrypted HD Room Ready</span>
                  </div>
                  <span className="session-codec">1080p • 60fps</span>
                </div>

                <div className="vitals-strip">
                  <div className="vital-item">
                    <HeartPulseIcon size={16} className="text-rose-500" />
                    <span className="vital-label">Vitals Sync:</span>
                    <strong className="vital-val">Active</strong>
                  </div>
                  <div className="vital-item">
                    <PrescriptionIcon size={16} className="text-sky-600" />
                    <span className="vital-label">Rx Routing:</span>
                    <strong className="vital-val">Instant</strong>
                  </div>
                </div>

                <a href="#find-doctors" className="btn btn-primary btn-block">
                  <VideoIcon size={18} />
                  <span>Connect With Dr. Chen</span>
                </a>
              </div>
            </div>

            {/* Floating Trust Pill 1 */}
            <div className="floating-badge badge-top-right">
              <div className="float-icon-bubble bg-teal-light">
                <PrescriptionIcon size={18} className="text-teal" />
              </div>
              <div className="float-badge-text">
                <span className="float-title">E-Prescription Sent</span>
                <span className="float-subtitle">Direct to local pharmacy</span>
              </div>
            </div>

            {/* Floating Trust Pill 2 */}
            <div className="floating-badge badge-bottom-left">
              <div className="float-icon-bubble bg-sky-light">
                <ShieldCheckIcon size={18} className="text-sky" />
              </div>
              <div className="float-badge-text">
                <span className="float-title">100% Confidential</span>
                <span className="float-subtitle">Encrypted &amp; HIPAA-aligned</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
