import { Link } from 'react-router-dom'
import {
  LogoIcon,
  ShieldCheckIcon,
  LockIcon,
  PhoneIcon,
  MailIcon,
  ClockIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  TwitterXIcon,
} from './Icons'
import { useLanguage } from '../context/useLanguage'

/**
 * ============================================================================
 * UNCONFIGURED PRE-LAUNCH CONTACT CONSTANTS
 * ============================================================================
 * IMPORTANT FOR DEPLOYMENT:
 * These contact details and social media URLs are non-production placeholders.
 * Before deploying to production, replace with verified institutional contact numbers,
 * official support email addresses, and registered organization social profiles.
 * ============================================================================
 */
const UNCONFIGURED_CONTACT = {
  phone: {
    display: '+1 (800) 555-DOCS',
    href: 'tel:+18005553627',
  },
  email: {
    display: 'support@meetdoc.example.com',
    href: 'mailto:support@meetdoc.example.com',
  },
  hours: '24/7 Virtual Support',
}

const UNCONFIGURED_SOCIAL_CHANNELS = [
  {
    name: 'Facebook',
    icon: FacebookIcon,
    url: 'https://facebook.com/meetdoc-placeholder',
    ariaLabel: 'MeetDoc on Facebook (Placeholder)',
  },
  {
    name: 'Instagram',
    icon: InstagramIcon,
    url: 'https://instagram.com/meetdoc-placeholder',
    ariaLabel: 'MeetDoc on Instagram (Placeholder)',
  },
  {
    name: 'LinkedIn',
    icon: LinkedinIcon,
    url: 'https://linkedin.com/company/meetdoc-placeholder',
    ariaLabel: 'MeetDoc on LinkedIn (Placeholder)',
  },
  {
    name: 'X (Twitter)',
    icon: TwitterXIcon,
    url: 'https://x.com/meetdoc-placeholder',
    ariaLabel: 'MeetDoc on X (Placeholder)',
  },
]

export const Footer = () => {
  const { t } = useLanguage()

  return (
    <footer className="footer-wrapper">
      {/* Emergency Notice Banner */}
      <div className="emergency-banner">
        <div className="container emergency-content">
          <span className="emergency-tag">{t.footer.emergencyTag}</span>
          <p className="emergency-text">
            {t.footer.emergencyText}
          </p>
        </div>
      </div>

      <div className="container footer-main">
        <div className="footer-grid">
          {/* Brand & Mission Info */}
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand" aria-label="MeetDoc Home">
              <LogoIcon size={32} />
              <div className="brand-text">
                <span className="brand-title">
                  Meet<span className="brand-accent">Doc</span>
                </span>
                <span className="brand-tag">{t.nav.brandTag}</span>
              </div>
            </Link>
            <p className="footer-bio">
              {t.footer.bio}
            </p>

            <div className="security-badges">
              <div className="sec-badge">
                <ShieldCheckIcon size={16} />
                <span>{t.footer.hipaaAligned}</span>
              </div>
              <div className="sec-badge">
                <LockIcon size={16} />
                <span>{t.footer.sslEncrypted}</span>
              </div>
            </div>

            {/* Social Channels */}
            <div className="footer-social-section">
              <h5 className="footer-subheading">{t.footer.socialHeading}</h5>
              <div className="footer-social-icons">
                {UNCONFIGURED_SOCIAL_CHANNELS.map((social) => {
                  const Icon = social.icon
                  return (
                    <a
                      key={social.name}
                      href={social.url}
                      className="social-icon-btn"
                      aria-label={social.ariaLabel}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon size={18} />
                    </a>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Column 1: For Patients */}
          <div className="footer-col">
            <h4 className="footer-heading">{t.footer.colPatients}</h4>
            <ul className="footer-links">
              <li><Link to="/doctors">{t.nav.findDoctors}</Link></li>
              <li><a href="/#how-it-works">{t.nav.howItWorks}</a></li>
              <li><Link to="/about">{t.nav.aboutUs}</Link></li>
              <li><a href="/#specialties">{t.nav.specialties}</a></li>
              <li><a href="/#benefits">{t.nav.benefits}</a></li>
              <li><Link to="/faq">{t.nav.faq}</Link></li>
            </ul>
          </div>

          {/* Column 2: Specialties */}
          <div className="footer-col">
            <h4 className="footer-heading">{t.footer.colSpecialties}</h4>
            <ul className="footer-links">
              <li><Link to="/doctors?specialty=Urgent+Care+%26+Infections">{t.specialties.items[0]?.title || 'Urgent Care'}</Link></li>
              <li><Link to="/doctors?specialty=Primary+%26+Preventive+Care">{t.specialties.items[1]?.title || 'Primary Care'}</Link></li>
              <li><Link to="/doctors?specialty=Dermatology+%26+Skin">{t.specialties.items[2]?.title || 'Dermatology'}</Link></li>
              <li><Link to="/doctors?specialty=Mental+Health+%26+Therapy">{t.specialties.items[3]?.title || 'Mental Health'}</Link></li>
              <li><Link to="/doctors?specialty=Pediatrics+(Children)">{t.specialties.items[4]?.title || 'Pediatrics'}</Link></li>
              <li><Link to="/doctors?specialty=Women’s+Health">{t.specialties.items[6]?.title || 'Women’s Health'}</Link></li>
            </ul>
          </div>

          {/* Column 3: Contact & Support (Newly Implemented) */}
          <div className="footer-col footer-contact-col">
            <h4 className="footer-heading">{t.footer.colContact}</h4>
            <div className="contact-details">
              <div className="contact-item">
                <div className="contact-icon-bubble">
                  <PhoneIcon size={16} />
                </div>
                <div className="contact-text">
                  <span className="contact-label">{t.footer.phoneLabel}</span>
                  <a href={UNCONFIGURED_CONTACT.phone.href} className="contact-value">
                    {UNCONFIGURED_CONTACT.phone.display}
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon-bubble">
                  <MailIcon size={16} />
                </div>
                <div className="contact-text">
                  <span className="contact-label">{t.footer.emailLabel}</span>
                  <a href={UNCONFIGURED_CONTACT.email.href} className="contact-value">
                    {UNCONFIGURED_CONTACT.email.display}
                  </a>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon-bubble">
                  <ClockIcon size={16} />
                </div>
                <div className="contact-text">
                  <span className="contact-label">{t.footer.hoursLabel}</span>
                  <span className="contact-value">{t.footer.hoursVal}</span>
                </div>
              </div>
            </div>

            <p className="contact-notice">
              {t.footer.unconfiguredNotice}
            </p>
          </div>
        </div>

        {/* Bottom Legal & Copyright */}
        <div className="footer-bottom">
          <p className="copyright">
            &copy; {new Date().getFullYear()} {t.footer.rightsReserved}
          </p>
          <div className="footer-legal-links">
            <Link to="/faq">{t.footer.privacy}</Link>
            <span className="dot-divider">•</span>
            <Link to="/faq">{t.footer.terms}</Link>
            <span className="dot-divider">•</span>
            <Link to="/faq">{t.footer.hipaa}</Link>
            <span className="dot-divider">•</span>
            <Link to="/faq">{t.footer.accessibility}</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
