import {
  AwardIcon,
  ClockIcon,
  ShieldCheckIcon,
  PrescriptionIcon,
  LockIcon,
  HeartPulseIcon,
  CheckCircleIcon,
} from './Icons'

const BENEFITS = [
  {
    icon: AwardIcon,
    title: 'Board-Certified Physicians',
    description:
      'Every doctor on MeetDoc goes through thorough background verification, license verification, and rigorous clinical vetting.',
    badge: '100% Verified',
  },
  {
    icon: ClockIcon,
    title: '24/7 On-Demand Access',
    description:
      'Whether it is midnight or a holiday weekend, consult a physician in under 15 minutes without booking weeks in advance.',
    badge: 'Zero Wait Rooms',
  },
  {
    icon: PrescriptionIcon,
    title: 'Direct-to-Pharmacy Prescriptions',
    description:
      'Medications and refills are digitally routed immediately to your designated pharmacy for convenient same-day pickup or delivery.',
    badge: 'Instant E-Routing',
  },
  {
    icon: LockIcon,
    title: 'HIPAA & HITRUST Compliant',
    description:
      'All video sessions, clinical notes, and patient records are safeguarded with end-to-end 256-bit encryption and strict medical privacy.',
    badge: 'Military-Grade Security',
  },
  {
    icon: HeartPulseIcon,
    title: 'Comprehensive Follow-Up Care',
    description:
      'Receive detailed consultation summaries, track health vitals, and send follow-up questions to your physician after your appointment.',
    badge: 'Continuous Support',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Clear, Transparent Pricing',
    description:
      'No surprise out-of-network bills or hidden facility fees. See exact consultation fees before speaking with your doctor.',
    badge: 'No Hidden Costs',
  },
]

export const Benefits = () => {
  return (
    <section id="benefits" className="benefits-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-eyebrow">Why Patients Trust MeetDoc</span>
          <h2 className="section-heading">Modern Telehealth Built Around You</h2>
          <p className="section-subheading">
            We combined top-tier medical expertise with modern technology to deliver
            the fastest, safest, and most convenient healthcare experience possible.
          </p>
        </div>

        <div className="benefits-grid">
          {BENEFITS.map((benefit) => {
            const IconComponent = benefit.icon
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
                  <span>Verified clinical standard</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
