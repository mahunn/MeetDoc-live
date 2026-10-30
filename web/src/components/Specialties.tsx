import { Link } from 'react-router-dom'
import {
  StethoscopeIcon,
  HeartPulseIcon,
  PrescriptionIcon,
  VideoIcon,
  ShieldCheckIcon,
  UserIcon,
  ArrowRightIcon,
  SparklesIcon,
} from './Icons'
import { useLanguage } from '../context/useLanguage'

const SPECIALTY_ICONS = [
  StethoscopeIcon,
  HeartPulseIcon,
  SparklesIcon,
  UserIcon,
  ShieldCheckIcon,
  PrescriptionIcon,
  HeartPulseIcon,
  VideoIcon,
]

export const Specialties = () => {
  const { t } = useLanguage()

  return (
    <section id="specialties" className="specialties-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-eyebrow">{t.specialties.eyebrow}</span>
          <h2 className="section-heading">{t.specialties.heading}</h2>
          <p className="section-subheading">
            {t.specialties.subheading}
          </p>
        </div>

        <div className="specialties-grid">
          {t.specialties.items.map((spec, idx) => {
            const IconComp = SPECIALTY_ICONS[idx] || StethoscopeIcon
            return (
              <div key={spec.title} className="specialty-card">
                {spec.popular && <span className="popular-pill">{t.specialties.popularTag}</span>}
                <div className="specialty-icon-wrapper">
                  <IconComp size={24} />
                </div>
                <h3 className="specialty-card-title">{spec.title}</h3>
                <p className="specialty-card-desc">{spec.description}</p>
                <div className="specialty-card-footer">
                  <span className="specialty-wait">{spec.wait}</span>
                  <Link
                    to={`/doctors?specialty=${encodeURIComponent(spec.title)}`}
                    className="specialty-link"
                    aria-label={`${t.specialties.consultBtn} - ${spec.title}`}
                  >
                    <span>{t.specialties.consultBtn}</span>
                    <ArrowRightIcon size={14} />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
