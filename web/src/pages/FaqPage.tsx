import { useState, useMemo } from 'react'
import {
  ChevronDownIcon,
  SearchIcon,
  SparklesIcon,
  CloseIcon,
  ClockIcon,
} from '../components/Icons'
import { useLanguage } from '../context/useLanguage'

interface FaqItemData {
  category: 'general' | 'consults' | 'rx' | 'privacy' | 'billing'
  question: string
  questionBn: string
  answer: string
  answerBn: string
}

const FAQ_DATABASE: FaqItemData[] = [
  {
    category: 'general',
    question: 'What health conditions can MeetDoc doctors treat online?',
    questionBn: 'মিটডকের চিকিৎসকরা অনলাইনে কী ধরনের রোগের চিকিৎসা দিতে পারেন?',
    answer:
      'Our physicians can diagnose and manage a wide spectrum of non-emergency conditions, including colds, flu, allergies, sinus infections, bronchitis, sore throats, skin rashes, UTIs, pink eye, migraine headaches, minor injuries, anxiety, depression, and routine chronic condition follow-ups.',
    answerBn:
      'আমাদের চিকিৎসকরা অ-জরুরি বিভিন্ন রোগের রোগনির্ণয় ও চিকিৎসা দিতে পারেন—যেমন ঠান্ডা, ফ্লু, অ্যালার্জি, সাইনাস সংক্রমণ, ব্রঙ্কাইটিস, গলা ব্যথা, ত্বকের ফুসকুড়ি, ইউটিআই, চোখের প্রদাহ, মাইগ্রেন, হালকা আঘাত, মানসিক উদ্বেগ এবং দীর্ঘস্থায়ী রোগের ফলো-আপ।',
  },
  {
    category: 'general',
    question: 'How fast can I speak to a doctor on demand?',
    questionBn: 'কত দ্রুত একজন ডাক্তারের সাথে কথা বলতে পারব?',
    answer:
      'On-demand urgent care consultations connect in an average of under 15 minutes, 24 hours a day, 7 days a week. You can also schedule an appointment in advance with a specific specialist at a time that works best for your calendar.',
    answerBn:
      'অন-ডিমান্ড জরুরি স্বাস্থ্য পরামর্শের জন্য গড়ে ১৫ মিনিটেরও কম সময়ে সংযোগ পাওয়া যায়, যা সপ্তাহে ৭ দিন ২৪ ঘণ্টাই সচল থাকে। এছাড়া আপনি আপনার সুবিধাজনক সময়ে নির্দিষ্ট বিশেষজ্ঞের অ্যাপয়েন্টমেন্টও অগ্রিম নির্ধারণ করতে পারেন।',
  },
  {
    category: 'consults',
    question: 'What devices and browsers can I use for video consultations?',
    questionBn: 'ভিডিও কনসালটেশনের জন্য আমি কী কী ডিভাইস বা ব্রাউজার ব্যবহার করতে পারব?',
    answer:
      'MeetDoc works seamlessly on modern smartphones, tablets, and computers. You can join directly from Google Chrome, Apple Safari, Microsoft Edge, or Mozilla Firefox without installing any proprietary plugins.',
    answerBn:
      'মিটডক যেকোনো আধুনিক স্মার্টফোন, ট্যাবলেট এবং কম্পিউটারে নির্বিঘ্নে কাজ করে। কোনো অতিরিক্ত প্লাগইন ইনস্টল না করেই গুগল ক্রোম, সাফারি, এজ বা ফায়ারফক্স থেকে সরাসরি ভিডিও রুমে যুক্ত হওয়া যায়।',
  },
  {
    category: 'consults',
    question: 'Can I receive an official doctor’s excuse note for work or university?',
    questionBn: 'আমি কি কর্মক্ষেত্র বা শিক্ষাপ্রতিষ্ঠানের জন্য অফিসিয়াল মেডিকেল সার্টিফিকেট পেতে পারি?',
    answer:
      'Yes. If your clinician evaluates your condition and determines that recovery time is medically necessary, they can issue a digitally signed medical excuse note accessible instantly from your portal.',
    answerBn:
      'হ্যাঁ, আপনার শারীরিক অবস্থা বিবেচনা করে চিকিৎসক যদি বিশ্রামের প্রয়োজন মনে করেন, তবে তিনি একটি ডিজিটাল অফিসিয়াল মেডিকেল সার্টিফিকেট প্রদান করবেন যা আপনি সরাসরি আপনার পোর্টাল থেকে ডাউনলোড করতে পারবেন।',
  },
  {
    category: 'rx',
    question: 'Can MeetDoc physicians prescribe medication and refills?',
    questionBn: 'মিটডকের চিকিৎসকরা কি প্রেসক্রিপশন ও ওষুধ রিফিল দিতে পারেন?',
    answer:
      'Yes. When medically appropriate, our licensed doctors can issue electronic prescriptions directly to your local pharmacy of choice. Please note that strict federal and state regulations prohibit prescribing DEA-controlled substances via telemedicine.',
    answerBn:
      'হ্যাঁ, চিকিৎসাগতভাবে প্রযোজ্য ক্ষেত্রে আমাদের লাইসেন্সপ্রাপ্ত চিকিৎসকরা সরাসরি আপনার পছন্দের ফার্মেসির জন্য ডিজিটাল ই-প্রেসক্রিপশন ইস্যু করতে পারেন। তবে সরকারি ও আন্তর্জাতিক আইন অনুযায়ী নিয়ন্ত্রিত মাদকদ্রব্য টেলিমেডিসিনে প্রেসক্রাইব করা নিষিদ্ধ।',
  },
  {
    category: 'rx',
    question: 'How do digital e-prescriptions reach my pharmacy?',
    questionBn: 'ডিজিটাল ই-প্রেসক্রিপশন কীভাবে আমার ফার্মেসিতে পৌঁছাবে?',
    answer:
      'At the conclusion of your visit, your doctor submits the prescription through our secure e-prescribing gateway. It is electronically routed to your designated pharmacy, ready for pickup or courier delivery.',
    answerBn:
      'পরামর্শ শেষ হওয়ার সাথে সাথে চিকিৎসক আমাদের নিরাপদ নেটওয়ার্কের মাধ্যমে প্রেসক্রিপশন সাবমিট করেন, যা স্বয়ংক্রিয়ভাবে আপনার নিকটস্থ নির্বাচিত ফার্মেসিতে পৌঁছে যায়।',
  },
  {
    category: 'privacy',
    question: 'Is my video consultation secure and HIPAA-compliant?',
    questionBn: 'আমার স্বাস্থ্য তথ্য ও ভিডিও কল কতটা নিরাপদ ও গোপনীয়?',
    answer:
      'Absolutely. All video visits, chat sessions, and medical records on MeetDoc adhere to rigorous HIPAA security standards. Our platform uses end-to-end 256-bit encryption, and your sensitive health information is never sold or shared with third parties.',
    answerBn:
      'সম্পূর্ণরূপে নিরাপদ। মিটডকের প্রতিটি ভিডিও কল, বার্তা এবং স্বাস্থ্য রেকর্ড কঠোর এইচআইপিএএ (HIPAA) মানদণ্ড অনুসরণ করে। আমাদের প্ল্যাটফর্ম ২৫৬-বিট এন্ড-টু-এন্ড এনক্রিপশন ব্যবহার করে এবং আপনার তথ্য কখনোই তৃতীয় পক্ষের কাছে হস্তান্তর করা হয় না।',
  },
  {
    category: 'billing',
    question: 'How does payment work for appointments?',
    questionBn: 'অ্যাপয়েন্টমেন্টের পেমেন্ট কীভাবে সম্পন্ন করতে হয়?',
    answer:
      'Consultation fees are shown transparently upfront before booking. You are never billed surprise facility fees. Payment methods include credit/debit cards and supported mobile financial gateways.',
    answerBn:
      'পরামর্শের ফি বুকিংয়ের পূর্বেই সম্পূর্ণ স্বচ্ছভাবে দেখানো হয়। কোনো গোপন বা অপ্রত্যাশিত চার্জ নেই। ডেবিট/ক্রেডিট কার্ড এবং অনুমোদিত মোবাইল ব্যাংকিংয়ের মাধ্যমে সহজে ফি পরিশোধ করা যায়।',
  },
  {
    category: 'billing',
    question: 'What is the cancellation and refund policy?',
    questionBn: 'অ্যাপয়েন্টমেন্ট বাতিল ও রিফান্ড পলিসি কী?',
    answer:
      'You can cancel or reschedule any scheduled visit up to 2 hours before the appointment time for a full refund or credit. If a clinician is unable to attend, 100% of your fee is refunded automatically.',
    answerBn:
      'অ্যাপয়েন্টমেন্টের ২ ঘণ্টা আগ পর্যন্ত যেকোনো সময় কোনো চার্জ ছাড়াই ভিজিট বাতিল বা পুনর্নির্ধারণ করা যায়। ডাক্তার উপস্থিত হতে ব্যর্থ হলে সম্পূর্ণ ফি স্বয়ংক্রিয়ভাবে ফেরত প্রদান করা হয়।',
  },
]

export const FaqPage = () => {
  const { t, language } = useLanguage()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [openIndices, setOpenIndices] = useState<number[]>([0])

  const toggleAccordion = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    )
  }

  const filteredFaqs = useMemo(() => {
    return FAQ_DATABASE.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false
      }

      // Search filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase()
        const qText = (language === 'bn' ? item.questionBn : item.question).toLowerCase()
        const aText = (language === 'bn' ? item.answerBn : item.answer).toLowerCase()
        if (!qText.includes(query) && !aText.includes(query)) {
          return false
        }
      }

      return true
    })
  }, [selectedCategory, searchTerm, language])

  return (
    <div className="faq-page-view">
      {/* Header */}
      <section className="faq-page-hero">
        <div className="container">
          <div className="faq-page-hero-content text-center">
            <span className="section-eyebrow">
              <SparklesIcon size={16} />
              <span>{t.faqPage.eyebrow}</span>
            </span>
            <h1 className="section-heading">{t.faqPage.title}</h1>
            <p className="section-subheading">{t.faqPage.subtitle}</p>

            {/* Search Input */}
            <div className="faq-search-wrapper">
              <div className="input-with-icon flex-grow">
                <SearchIcon size={20} className="input-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder={t.faqPage.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label={t.faqPage.searchPlaceholder}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="input-clear-btn"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                  >
                    <CloseIcon size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content & Category Tabs */}
      <section className="faq-page-main">
        <div className="container faq-container">
          {/* Category Tabs */}
          <div className="faq-category-pills">
            <button
              type="button"
              className={`cat-pill ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              {t.faqPage.categories.all}
            </button>
            <button
              type="button"
              className={`cat-pill ${selectedCategory === 'general' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('general')}
            >
              {t.faqPage.categories.general}
            </button>
            <button
              type="button"
              className={`cat-pill ${selectedCategory === 'consults' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('consults')}
            >
              {t.faqPage.categories.consults}
            </button>
            <button
              type="button"
              className={`cat-pill ${selectedCategory === 'rx' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('rx')}
            >
              {t.faqPage.categories.rx}
            </button>
            <button
              type="button"
              className={`cat-pill ${selectedCategory === 'privacy' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('privacy')}
            >
              {t.faqPage.categories.privacy}
            </button>
            <button
              type="button"
              className={`cat-pill ${selectedCategory === 'billing' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('billing')}
            >
              {t.faqPage.categories.billing}
            </button>
          </div>

          {/* Accordion List */}
          {filteredFaqs.length > 0 ? (
            <div className="faq-accordion-list">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openIndices.includes(idx)
                const questionText = language === 'bn' ? faq.questionBn : faq.question
                const answerText = language === 'bn' ? faq.answerBn : faq.answer

                return (
                  <div key={faq.question} className={`faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => toggleAccordion(idx)}
                      aria-expanded={isOpen}
                    >
                      <span className="faq-question-text">{questionText}</span>
                      <span className={`faq-icon ${isOpen ? 'rotate' : ''}`}>
                        <ChevronDownIcon size={20} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="faq-answer">
                        <p>{answerText}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="empty-results-box">
              <ClockIcon size={28} className="text-teal" />
              <p className="empty-desc">{t.faqPage.noResults}</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('all')
                }}
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

