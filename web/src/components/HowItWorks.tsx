import {
  UserIcon,
  VideoIcon,
  PrescriptionIcon,
  ChatIcon,
  CheckCircleIcon,
} from './Icons'

const STEPS = [
  {
    stepNumber: '01',
    title: 'Choose Your Specialist',
    description:
      'Search through board-certified physicians, therapists, and specialists. Filter by availability, language, and verified patient reviews.',
    icon: UserIcon,
    badgeText: 'Over 30 Specialties',
    highlights: ['Vetted credentials', 'Real patient ratings', 'Filter by language'],
  },
  {
    stepNumber: '02',
    title: 'Connect in HD Video',
    description:
      'Join your private, secure virtual exam room in under 15 minutes. No extra software needed—join directly from any phone, tablet, or browser.',
    icon: VideoIcon,
    badgeText: 'Zero Waiting Rooms',
    highlights: ['HIPAA encrypted', 'Crystal-clear audio/video', 'Device agnostic'],
  },
  {
    stepNumber: '03',
    title: 'Receive Care & Prescriptions',
    description:
      'Discuss your symptoms, receive an accurate medical diagnosis, and have official e-prescriptions routed straight to your local pharmacy.',
    icon: PrescriptionIcon,
    badgeText: 'Instant Pharmacy Routing',
    highlights: ['E-prescriptions', 'Doctor medical notes', 'Personal care roadmap'],
  },
  {
    stepNumber: '04',
    title: 'Continuous Follow-Up',
    description:
      'Access your encrypted health records, review consultation notes, and send follow-up questions to your provider anytime.',
    icon: ChatIcon,
    badgeText: 'Ongoing Support',
    highlights: ['Direct chat follow-up', 'Exportable clinical notes', 'Care team sync'],
  },
]

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="how-it-works-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-eyebrow">Simple &amp; Seamless</span>
          <h2 className="section-heading">How MeetDoc Works</h2>
          <p className="section-subheading">
            Getting professional medical care shouldn’t require waiting hours in a clinic.
            Experience modern healthcare in 4 straightforward steps.
          </p>
        </div>

        <div className="steps-grid">
          {STEPS.map((step, idx) => {
            const IconComponent = step.icon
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

                {idx < STEPS.length - 1 && <div className="step-connector-line"></div>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
