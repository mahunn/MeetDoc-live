import { SearchIcon, ArrowRightIcon, ShieldCheckIcon, ClockIcon } from './Icons'

export const CtaSection = () => {
  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-card">
          <div className="cta-card-content">
            <span className="cta-eyebrow">Start Feeling Better Today</span>
            <h2 className="cta-heading">
              Ready to Speak with a Board-Certified Doctor?
            </h2>
            <p className="cta-description">
              Connect in under 15 minutes. No waiting rooms, no stressful traffic,
              and no surprises. Accessible, compassionate healthcare on your schedule.
            </p>

            <div className="cta-buttons">
              <a href="#find-doctors" className="btn btn-white btn-lg">
                <SearchIcon size={20} className="text-teal" />
                <span>Find a Doctor Now</span>
                <ArrowRightIcon size={18} />
              </a>
              <button
                type="button"
                className="btn btn-translucent btn-lg"
                onClick={() => alert('Registration flow will be integrated with Supabase.')}
              >
                <span>Create Free Patient Account</span>
              </button>
            </div>

            <div className="cta-badges">
              <div className="cta-badge-item">
                <ShieldCheckIcon size={18} />
                <span>HIPAA Compliant &amp; Private</span>
              </div>
              <div className="cta-badge-item">
                <ClockIcon size={18} />
                <span>Available 24/7/365</span>
              </div>
              <div className="cta-badge-item">
                <span className="badge-bullet">•</span>
                <span>Direct Pharmacy Routing</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
