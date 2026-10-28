import { StarIcon, CheckCircleIcon } from './Icons'

const TESTIMONIALS = [
  {
    author: 'Marcus Vance',
    role: 'Working Parent',
    location: 'Austin, TX',
    rating: 5,
    title: 'Lifesaver on a Sunday night',
    comment:
      'My 4-year-old had a sudden 102°F fever and rash on a Sunday evening. Within 9 minutes we were talking to an incredible pediatrician who calmed our nerves, diagnosed an ear infection, and sent antibiotics to our 24h pharmacy.',
    consultType: 'Pediatrics Visit',
  },
  {
    author: 'Dr. Rebecca Miller, PhD',
    role: 'Research Scientist',
    location: 'Seattle, WA',
    rating: 5,
    title: 'Thorough, respectful, and so efficient',
    comment:
      'As a healthcare researcher, I have high standards for clinical communication. Dr. Chen took the time to review my full symptom history and explain my treatment options clearly. No rushed 5-minute dismissive visit.',
    consultType: 'Primary Care Consult',
  },
  {
    author: 'Daniel Kim',
    role: 'Software Architect',
    location: 'Denver, CO',
    rating: 5,
    title: 'No more wasting 3 hours at urgent care clinics',
    comment:
      'I woke up with severe strep symptoms while on a business trip. Connected with a MeetDoc physician from my hotel room, got diagnosed, and picked up my prescription downstairs 30 minutes later. Flawless experience.',
    consultType: 'Urgent Care Visit',
  },
]

export const Testimonials = () => {
  return (
    <section className="testimonials-section">
      <div className="container">
        <div className="section-header text-center">
          <span className="section-eyebrow">Real Patient Stories</span>
          <h2 className="section-heading">Loved by Over 250,000 Patients</h2>
          <p className="section-subheading">
            See how MeetDoc is making healthcare faster, friendlier, and more accessible every day.
          </p>
        </div>

        <div className="testimonials-grid">
          {TESTIMONIALS.map((item) => (
            <div key={item.author} className="testimonial-card">
              <div className="testimonial-stars">
                {[...Array(item.rating)].map((_, i) => (
                  <StarIcon key={i} size={16} className="star-gold" />
                ))}
                <span className="rating-badge">Verified Visit</span>
              </div>

              <h3 className="testimonial-title">"{item.title}"</h3>
              <p className="testimonial-body">{item.comment}</p>

              <div className="testimonial-footer">
                <div className="patient-avatar">
                  <span>{item.author.split(' ').map((n) => n[0]).join('')}</span>
                </div>
                <div className="patient-info">
                  <div className="patient-name-row">
                    <strong className="patient-name">{item.author}</strong>
                    <CheckCircleIcon size={14} className="text-teal" />
                  </div>
                  <span className="patient-role">{item.role} • {item.location}</span>
                </div>
              </div>

              <div className="testimonial-consult-tag">
                <span>{item.consultType}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
