import { LogoIcon, ShieldCheckIcon, LockIcon } from './Icons'

export const Footer = () => {
  return (
    <footer className="footer-wrapper">
      {/* Emergency Notice Banner */}
      <div className="emergency-banner">
        <div className="container emergency-content">
          <span className="emergency-tag">Medical Emergency Notice</span>
          <p className="emergency-text">
            MeetDoc is intended for non-emergency medical consultations. If you are experiencing
            chest pain, severe difficulty breathing, sudden stroke-like symptoms, or any life-threatening
            emergency, please call <strong>911</strong> or go to the nearest emergency room immediately.
          </p>
        </div>
      </div>

      <div className="container footer-main">
        <div className="footer-grid">
          {/* Brand Info */}
          <div className="footer-brand-col">
            <a href="#" className="footer-brand">
              <LogoIcon size={32} />
              <div className="brand-text">
                <span className="brand-title">
                  Meet<span className="brand-accent">Doc</span>
                </span>
                <span className="brand-tag">Telehealth SaaS</span>
              </div>
            </a>
            <p className="footer-bio">
              Modern telemedicine platform connecting patients with licensed, board-certified
              physicians across all major specialties. Accessible, secure, and compassionate care 24/7.
            </p>

            <div className="security-badges">
              <div className="sec-badge">
                <ShieldCheckIcon size={16} />
                <span>HIPAA Aligned</span>
              </div>
              <div className="sec-badge">
                <LockIcon size={16} />
                <span>256-Bit SSL Encrypted</span>
              </div>
            </div>
          </div>

          {/* Column 1: For Patients */}
          <div className="footer-col">
            <h4 className="footer-heading">For Patients</h4>
            <ul className="footer-links">
              <li><a href="#find-doctors">Find a Doctor</a></li>
              <li><a href="#how-it-works">How It Works</a></li>
              <li><a href="#specialties">Specialties &amp; Services</a></li>
              <li><a href="#benefits">Key Benefits</a></li>
              <li><a href="#faq">Prescription Policy</a></li>
              <li><a href="#faq">Patient FAQ</a></li>
            </ul>
          </div>

          {/* Column 2: Popular Specialties */}
          <div className="footer-col">
            <h4 className="footer-heading">Specialties</h4>
            <ul className="footer-links">
              <li><a href="#specialties">Urgent Care</a></li>
              <li><a href="#specialties">Primary Care</a></li>
              <li><a href="#specialties">Dermatology</a></li>
              <li><a href="#specialties">Mental Health</a></li>
              <li><a href="#specialties">Pediatrics</a></li>
              <li><a href="#specialties">Women’s Health</a></li>
            </ul>
          </div>

          {/* Column 3: Providers & Company */}
          <div className="footer-col">
            <h4 className="footer-heading">For Providers</h4>
            <ul className="footer-links">
              <li><a href="#home">Join Provider Network</a></li>
              <li><a href="#home">Clinical Guidelines</a></li>
              <li><a href="#home">Telehealth EHR Integrations</a></li>
              <li><a href="#home">Provider Portal Login</a></li>
              <li><a href="#home">Credentialing Standards</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            &copy; {new Date().getFullYear()} MeetDoc Telehealth Platform, Inc. All rights reserved.
          </p>
          <div className="footer-legal-links">
            <a href="#privacy">Privacy Policy</a>
            <span className="dot-divider">•</span>
            <a href="#terms">Terms of Service</a>
            <span className="dot-divider">•</span>
            <a href="#hipaa">HIPAA Notice</a>
            <span className="dot-divider">•</span>
            <a href="#accessibility">Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
