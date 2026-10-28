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

const SPECIALTIES = [
  {
    title: 'Urgent Care & Infections',
    description: 'Immediate care for flu, colds, sore throat, sinus infections, UTIs, and fever.',
    icon: StethoscopeIcon,
    wait: 'Avg wait: 7 mins',
    popular: true,
  },
  {
    title: 'Primary & Preventive Care',
    description: 'Routine wellness consultations, chronic condition management, and lab reviews.',
    icon: HeartPulseIcon,
    wait: 'Avg wait: 12 mins',
    popular: true,
  },
  {
    title: 'Dermatology & Skin',
    description: 'Expert evaluation for acne, rashes, eczema, skin lesions, and hair loss.',
    icon: SparklesIcon,
    wait: 'Same-day appointments',
    popular: true,
  },
  {
    title: 'Mental Health & Therapy',
    description: 'Confidential counseling for anxiety, depression, burnout, and emotional wellness.',
    icon: UserIcon,
    wait: 'Book in advance or 24/7',
    popular: true,
  },
  {
    title: 'Pediatrics (Children)',
    description: 'Gentle, experienced pediatric doctors for childhood fevers, coughs, and allergies.',
    icon: ShieldCheckIcon,
    wait: 'Avg wait: 10 mins',
    popular: false,
  },
  {
    title: 'Prescriptions & Refills',
    description: 'Fast, secure renewal of ongoing maintenance medications sent to your pharmacy.',
    icon: PrescriptionIcon,
    wait: 'Instant e-delivery',
    popular: false,
  },
  {
    title: 'Women’s Health',
    description: 'Compassionate care for reproductive wellness, family planning, and hormone health.',
    icon: HeartPulseIcon,
    wait: 'Avg wait: 15 mins',
    popular: false,
  },
  {
    title: 'Cardiology & Heart Health',
    description: 'Specialist consultations for blood pressure, cholesterol, and preventive cardiology.',
    icon: VideoIcon,
    wait: 'Specialist scheduling',
    popular: false,
  },
]

export const Specialties = () => {
  return (
    <section id="specialties" className="specialties-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-eyebrow">Comprehensive Virtual Clinic</span>
          <h2 className="section-heading">Browse Healthcare by Specialty</h2>
          <p className="section-subheading">
            Connect with certified clinicians across more than 30 clinical areas from the privacy of your home.
          </p>
        </div>

        <div className="specialties-grid">
          {SPECIALTIES.map((spec) => {
            const IconComp = spec.icon
            return (
              <div key={spec.title} className="specialty-card">
                {spec.popular && <span className="popular-pill">Most Requested</span>}
                <div className="specialty-icon-wrapper">
                  <IconComp size={24} />
                </div>
                <h3 className="specialty-card-title">{spec.title}</h3>
                <p className="specialty-card-desc">{spec.description}</p>
                <div className="specialty-card-footer">
                  <span className="specialty-wait">{spec.wait}</span>
                  <a href="#find-doctors" className="specialty-link" aria-label={`Find ${spec.title} doctors`}>
                    <span>Consult</span>
                    <ArrowRightIcon size={14} />
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
