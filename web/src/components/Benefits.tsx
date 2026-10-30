import {
  AwardIcon,
  ClockIcon,
  ShieldCheckIcon,
  PrescriptionIcon,
  LockIcon,
  HeartPulseIcon,
  CheckCircleIcon,
} from './Icons'
import { useLanguage } from '../context/useLanguage'

const BENEFIT_ICONS = [
  AwardIcon,
  ClockIcon,
  PrescriptionIcon,
  LockIcon,
  HeartPulseIcon,
  ShieldCheckIcon,
]

export const Benefits = () => {
  const { t } = useLanguage()

  return (
    <section id="benefits" className="benefits-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-eyebrow">{t.benefits.eyebrow}</span>
          <h2 className="section-heading">{t.benefits.heading}</h2>
          <p className="section-subheading">
            {t.benefits.subheading}
          </p>
        </div>

        <div className="benefits-grid">
          {t.benefits.items.map((benefit, idx) => {
            const IconComponent = BENEFIT_ICONS[idx] || AwardIcon
            return (
              <div key={benefit.title} className="benefit-card">
                <div className="benefit-card-top">
                  <div className="benefit-icon-box">
                    <IconComponent size={24} />
                  </div>
                  <span className="benefit-badge">{benefit.badge}</span>
                </div>
                <h3 className="benefit-title">{benefit.title}</h3>
                <p className="benefit-description">{benefit.description}</p>
                <div className="benefit-check">
                  <CheckCircleIcon size={16} className="text-teal" />
                  <span>{t.benefits.verifiedStandard}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
