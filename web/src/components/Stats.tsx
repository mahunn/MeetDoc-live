import { AwardIcon, ClockIcon, StarIcon, HeartPulseIcon } from './Icons'
import { useLanguage } from '../context/useLanguage'

const STAT_ICONS = [AwardIcon, ClockIcon, StarIcon, HeartPulseIcon]

export const Stats = () => {
  const { t } = useLanguage()

  return (
    <section className="stats-section">
      <div className="container">
        <div className="stats-grid">
          {t.stats.items.map((stat, idx) => {
            const Icon = STAT_ICONS[idx] || AwardIcon
            return (
              <div key={stat.label} className="stat-card">
                <div className="stat-icon-wrap">
                  <Icon size={24} />
                </div>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-description">{stat.description}</div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
