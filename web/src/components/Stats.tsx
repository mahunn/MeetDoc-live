import { AwardIcon, ClockIcon, StarIcon, HeartPulseIcon } from './Icons'

const STATS = [
  {
    number: '1,200+',
    label: 'Licensed Providers',
    description: 'Board-certified across 30+ medical specialties',
    icon: AwardIcon,
  },
  {
    number: '< 15 min',
    label: 'Average Wait Time',
    description: 'Instant connect for on-demand virtual urgent care',
    icon: ClockIcon,
  },
  {
    number: '98.7%',
    label: 'Patient Satisfaction',
    description: 'Rated 4.9/5 stars across 28,000+ verified reviews',
    icon: StarIcon,
  },
  {
    number: '250,000+',
    label: 'Completed Visits',
    description: 'Trusted by families and professionals nationwide',
    icon: HeartPulseIcon,
  },
]

export const Stats = () => {
  return (
    <section className="stats-section">
      <div className="container">
        <div className="stats-grid">
          {STATS.map((stat) => {
            const Icon = stat.icon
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
