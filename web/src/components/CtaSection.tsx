import { Link } from 'react-router-dom'
import { SearchIcon, ArrowRightIcon, ShieldCheckIcon, ClockIcon } from './Icons'
import { useLanguage } from '../context/useLanguage'

interface CtaSectionProps {
  onOpenAuthNotice: (type: 'register') => void
}

export const CtaSection = ({ onOpenAuthNotice }: CtaSectionProps) => {
  const { t } = useLanguage()

  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-card">
          <div className="cta-card-content">
            <span className="cta-eyebrow">{t.cta.eyebrow}</span>
            <h2 className="cta-heading">
              {t.cta.heading}
            </h2>
            <p className="cta-description">
              {t.cta.description}
            </p>

            <div className="cta-buttons">
              <Link to="/doctors" className="btn btn-white btn-lg">
                <SearchIcon size={20} className="text-teal" />
                <span>{t.cta.btnFind}</span>
                <ArrowRightIcon size={18} />
              </Link>
              <button
                type="button"
                className="btn btn-translucent btn-lg"
                onClick={() => onOpenAuthNotice('register')}
              >
                <span>{t.cta.btnRegister}</span>
              </button>
            </div>

            <div className="cta-badges">
              <div className="cta-badge-item">
                <ShieldCheckIcon size={18} />
                <span>{t.cta.badge1}</span>
              </div>
              <div className="cta-badge-item">
                <ClockIcon size={18} />
                <span>{t.cta.badge2}</span>
              </div>
              <div className="cta-badge-item">
                <span className="badge-bullet">•</span>
                <span>{t.cta.badge3}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
