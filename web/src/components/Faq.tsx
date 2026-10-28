import { useState } from 'react'
import { ChevronDownIcon, SparklesIcon } from './Icons'

const FAQS = [
  {
    question: 'What health conditions can MeetDoc doctors treat online?',
    answer:
      'Our physicians can diagnose and manage a wide spectrum of non-emergency medical conditions, including colds, flu, allergies, sinus infections, bronchitis, sore throats, skin rashes, UTIs, pink eye, migraine headaches, minor injuries, anxiety, depression, and routine chronic condition follow-ups.',
  },
  {
    question: 'Can MeetDoc physicians prescribe medication and refills?',
    answer:
      'Yes. When medically appropriate, our licensed doctors can issue electronic prescriptions directly to your local pharmacy of choice (e.g., Walgreens, CVS, Walmart, or independent pharmacies). Please note that strict federal and state regulations prohibit prescribing DEA-controlled substances (such as narcotics, certain sedatives, or stimulant medications) via telemedicine.',
  },
  {
    question: 'How fast can I speak to a doctor?',
    answer:
      'On-demand urgent care consultations connect in an average of under 15 minutes, 24 hours a day, 7 days a week. You can also schedule an appointment in advance with a specific specialist at a time that works best for your calendar.',
  },
  {
    question: 'Is my consultation secure and HIPAA-compliant?',
    answer:
      'Absolutely. All video visits, chat sessions, and medical records on MeetDoc adhere to rigorous HIPAA security standards. Our platform uses end-to-end 256-bit encryption, and your sensitive health information is never sold or shared with third parties.',
  },
  {
    question: 'Can I receive a doctor’s note for my employer or school?',
    answer:
      'Yes. If your clinician determines that your condition requires time off to recover, they can issue an official digital doctor’s excuse note that you can download immediately from your patient portal.',
  },
  {
    question: 'What should I do if I have a life-threatening emergency?',
    answer:
      'MeetDoc is designed for non-emergency medical concerns. If you are experiencing chest pain, severe shortness of breath, sudden numbness, uncontrolled bleeding, or any life-threatening emergency, please call 911 or visit the nearest hospital emergency department immediately.',
  },
]

export const Faq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section id="faq" className="faq-section">
      <div className="container faq-container">
        <div className="section-header text-center">
          <span className="section-eyebrow">
            <SparklesIcon size={16} />
            <span>Got Questions?</span>
          </span>
          <h2 className="section-heading">Frequently Asked Questions</h2>
          <p className="section-subheading">
            Everything you need to know about online consultations, prescriptions, and privacy.
          </p>
        </div>

        <div className="faq-accordion">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div
                key={faq.question}
                className={`faq-item ${isOpen ? 'open' : ''}`}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                >
                  <span className="faq-question-text">{faq.question}</span>
                  <span className={`faq-icon ${isOpen ? 'rotate' : ''}`}>
                    <ChevronDownIcon size={20} />
                  </span>
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
