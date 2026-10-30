import {
  UserIcon,
  VideoIcon,
  PrescriptionIcon,
  ChatIcon,
  CheckCircleIcon,
} from './Icons'
import { useLanguage } from '../context/useLanguage'

const STEP_ICONS = [UserIcon, VideoIcon, PrescriptionIcon, ChatIcon]

export const HowItWorks = () => {
  const { t } = useLanguage()

  return (
    <section id="how-it-works" className="how-it-works-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-eyebrow">{t.howItWorks.eyebrow}</span>
          <h2 className="section-heading">{t.howItWorks.heading}</h2>
          <p className="section-subheading">
            {t.howItWorks.subheading}
          </p>
        </div>

        <div className="steps-grid">
          {t.howItWorks.steps.map((step, idx) => {
            const IconComponent = STEP_ICONS[idx] || UserIcon
            return (
              <div key={step.stepNumber} className="step-card">
                <div className="step-card-top">
                  <span className="step-number">{step.stepNumber}</span>
                  <div className="step-icon-bubble">
                    <IconComponent size={24} />
                  </div>
                </div>

                <div className="step-badge">{step.badgeText}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>

                <ul className="step-highlights">
                  {step.highlights.map((highlight) => (
                    <li key={highlight} className="step-highlight-item">
                      <CheckCircleIcon size={16} className="text-teal" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                {idx < t.howItWorks.steps.length - 1 && <div className="step-connector-line"></div>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
