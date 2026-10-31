import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BotIcon,
  SendIcon,
  ShieldCheckIcon,
  AlertCircleIcon,
  SearchIcon,
  SparklesIcon,
  ArrowRightIcon,
  UserIcon,
} from '../../components/Icons'
import { useLanguage } from '../../context/useLanguage'

interface ChatMessage {
  id: string
  sender: 'ai' | 'user'
  text: string
  time: string
  isEmergency?: boolean
  recommendedSpecialty?: string
}

interface SuggestedPrompt {
  label: string
  symptoms: string[]
  aiReply: string
  specialty: string
  isEmergency: boolean
}

let nextMsgId = 100
const getNextMsgId = () => `msg-${++nextMsgId}`

const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    label: 'Fever & sore throat (3 days)',
    symptoms: ['Fever', 'Sore Throat', 'Body Ache'],
    aiReply:
      'A high fever lasting over 3 days accompanied by throat pain commonly points to a pharyngeal or upper respiratory tract infection. Have you noticed difficulty swallowing or tonsillar white spots?',
    specialty: 'Family Medicine & Primary Care',
    isEmergency: false,
  },
  {
    label: 'Sudden chest pressure & sweating',
    symptoms: ['Chest Pressure', 'Sweating', 'Radiating Pain'],
    aiReply:
      'RED-FLAG SYMPTOM DETECTED: Sudden retrosternal chest tightness, pain radiating to the jaw/arm, or sweating can indicate acute coronary syndrome or myocardial infarction.',
    specialty: 'Cardiology & Heart Health',
    isEmergency: true,
  },
  {
    label: 'Severe migraine & light sensitivity',
    symptoms: ['Throbbing Headache', 'Photophobia', 'Nausea'],
    aiReply:
      'Unilateral throbbing head pain sensitive to bright lights or sound aligns with migraine with aura. Do you experience visual blind spots or numbness?',
    specialty: 'Neurology',
    isEmergency: false,
  },
  {
    label: 'Persistent itchy skin rash on arm',
    symptoms: ['Skin Erythema', 'Pruritus', 'Dry Patches'],
    aiReply:
      'An erythematous itchy rash localized to the limbs typically suggests contact dermatitis, eczema, or an allergic reaction. Have you used any new soaps, cosmetics, or topical chemicals?',
    specialty: 'Dermatology & Skin Care',
    isEmergency: false,
  },
  {
    label: 'Child with barking cough & fever',
    symptoms: ['Barking Cough', 'Pediatric Fever', 'Stridor'],
    aiReply:
      'Barking seal-like cough in pediatric patients is frequently associated with croup or viral laryngotracheobronchitis. Is there any noticeable chest indrawing while breathing?',
    specialty: 'Pediatrics (Child Health)',
    isEmergency: false,
  },
]

export const PatientAiAssistant = () => {
  const { language } = useLanguage()

  const [inputMessage, setInputMessage] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text:
        language === 'bn'
          ? 'আসসালামু আলাইকুম! আমি কিউরাএআই (CuraAI), আপনার প্রাথমিক স্বাস্থ্য সহায়ক। আপনার শারীরিক কোনো লক্ষণ বা উপসর্গ থাকলে আমাকে জানান। আমি আপনাকে উপযুক্ত বিশেষজ্ঞ চিকিৎসক বেছে নিতে সহায়তা করব।'
          : 'Hello! I am CuraAI, your preliminary clinical triage assistant. Please describe your symptoms or discomfort, and I will help determine urgency and recommend matching medical specialists.',
      time: '10:00 AM',
    },
  ])

  const [extractedSymptoms, setExtractedSymptoms] = useState<string[]>([])
  const [recommendedSpecialty, setRecommendedSpecialty] = useState<string | null>(null)
  const [emergencyAlert, setEmergencyAlert] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)

  const handleSelectPrompt = (prompt: SuggestedPrompt) => {
    const userMsg: ChatMessage = {
      id: getNextMsgId(),
      sender: 'user',
      text: prompt.label,
      time: 'Just now',
    }

    setMessages((prev) => [...prev, userMsg])
    setExtractedSymptoms((prev) => Array.from(new Set([...prev, ...prompt.symptoms])))
    setIsTyping(true)

    setTimeout(() => {
      const aiMsg: ChatMessage = {
        id: getNextMsgId(),
        sender: 'ai',
        text: prompt.aiReply,
        time: 'Just now',
        isEmergency: prompt.isEmergency,
        recommendedSpecialty: prompt.specialty,
      }
      setMessages((prev) => [...prev, aiMsg])
      setRecommendedSpecialty(prompt.specialty)
      if (prompt.isEmergency) {
        setEmergencyAlert(
          language === 'bn'
            ? 'জরুরি সতর্কবার্তা: বুকে চাপ বা শ্বাসকষ্টের ক্ষেত্রে অবিলম্বে ৯৯৯ নম্বরে কল করুন অথবা নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।'
            : 'CRITICAL WARNING: Acute chest tightness or stroke symptoms require immediate emergency room care. Call 999 (National Emergency) or visit the nearest hospital emergency unit immediately.'
        )
      } else {
        setEmergencyAlert(null)
      }
      setIsTyping(false)
    }, 800)
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputMessage.trim()) return

    const userText = inputMessage.trim()
    const userMsg: ChatMessage = {
      id: getNextMsgId(),
      sender: 'user',
      text: userText,
      time: 'Just now',
    }

    setMessages((prev) => [...prev, userMsg])
    setInputMessage('')
    setIsTyping(true)

    // Check keywords for triage simulation
    setTimeout(() => {
      const lower = userText.toLowerCase()
      let reply: string
      let spec: string
      let emergency = false

      if (lower.includes('chest') || lower.includes('heart') || lower.includes('breath')) {
        reply =
          'Chest pain, palpitations, or respiratory distress should be evaluated with urgency. If pain is severe, crushing, or accompanied by dizziness, seek emergency care immediately.'
        spec = 'Cardiology & Heart Health'
        emergency = true
        setEmergencyAlert('CRITICAL WARNING: Immediate in-person hospital evaluation advised.')
      } else if (lower.includes('skin') || lower.includes('rash') || lower.includes('itch')) {
        reply =
          'Based on skin irritation and itching, dermatological evaluation is appropriate. Avoid scratching or applying harsh unverified remedies.'
        spec = 'Dermatology & Skin Care'
      } else if (lower.includes('head') || lower.includes('migraine') || lower.includes('dizzy')) {
        reply =
          'Headache and vestibular discomfort can be explored through a neurology or primary care telehealth review. Rest in a dark, quiet room.'
        spec = 'Neurology'
      } else if (lower.includes('child') || lower.includes('baby') || lower.includes('kid')) {
        reply =
          'Pediatric illnesses require specialized evaluation. Monitor hydration levels, body temperature, and alertness closely.'
        spec = 'Pediatrics (Child Health)'
      } else if (lower.includes('stress') || lower.includes('sleep') || lower.includes('anxiety')) {
        reply =
          'Chronic stress, sleep disruption, or persistent anxiety can benefit immensely from certified psychological consultation and guided therapy.'
        spec = 'Mental Health & Therapy'
      } else {
        reply =
          'Thank you for providing that detail. For ongoing symptoms, a virtual consultation with a general primary care physician is recommended for initial diagnostic workup.'
        spec = 'Family Medicine & Primary Care'
      }

      setExtractedSymptoms((prev) => Array.from(new Set([...prev, userText.slice(0, 30)])))
      setRecommendedSpecialty(spec)

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: reply,
        time: 'Just now',
        isEmergency: emergency,
        recommendedSpecialty: spec,
      }
      setMessages((prev) => [...prev, aiMsg])
      setIsTyping(false)
    }, 800)
  }

  return (
    <div>
      {/* Header & Disclaimer */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span className="role-badge-pill role-badge-doctor">CuraAI v2.4</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            Clinical Triage Model (Simulated)
          </span>
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: '4px 0', color: 'var(--color-text-title)' }}>
          {language === 'bn' ? 'কিউরাএআই স্বাস্থ্য ট্রিয়াজ সহকারী' : 'CuraAI Medical Triage Assistant'}
        </h2>
        <div
          style={{
            padding: '8px 12px',
            backgroundColor: 'var(--color-bg-card-alt)',
            borderLeft: '4px solid var(--color-primary)',
            borderRadius: '6px',
            fontSize: '0.8rem',
            color: 'var(--color-text-body)',
            marginTop: '8px',
          }}
        >
          <strong>{language === 'bn' ? 'চিকিৎসা দাবিত্যাগ (Disclaimer):' : 'Clinical Disclaimer:'}</strong>{' '}
          {language === 'bn'
            ? 'কিউরাএআই একটি কৃত্রিম বুদ্ধিমত্তা চালিত প্রাথমিক তথ্য নির্দেশক টুল, এটি কোনো চূড়ান্ত চিকিৎসা ডায়াগনোসিস নয়। জীবনঘাতী সংকটে অবিলম্বে নিকটস্থ জরুরি বিভাগে যোগাযোগ করুন।'
            : 'CuraAI is an informational triage and routing tool, not a definitive diagnosis or physician substitute. In case of life-threatening symptoms, immediately call 999 or proceed to an emergency department.'}
        </div>
      </div>

      {/* Emergency Alert Banner if triggered */}
      {emergencyAlert && (
        <div
          style={{
            backgroundColor: '#fee2e2',
            border: '2px solid #ef4444',
            borderRadius: '10px',
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem',
            color: '#991b1b',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            animation: 'fadeIn 0.3s ease',
          }}
        >
          <AlertCircleIcon size={24} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ fontSize: '0.95rem' }}>
              {language === 'bn' ? 'জরুরি চিকিৎসা রেড-ফ্ল্যাগ চিহ্নিত হয়েছে!' : 'Emergency Red-Flag Warning!'}
            </strong>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', lineHeight: 1.5 }}>
              {emergencyAlert}
            </p>
          </div>
        </div>
      )}

      {/* Main Two-Column Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Conversational Chat UI */}
        <div className="dashboard-card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '620px' }}>
          {/* Chat Header */}
          <div
            style={{
              padding: '12px 18px',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--color-bg-card-alt)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'var(--gradient-brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <BotIcon size={18} />
              </div>
              <div>
                <strong style={{ fontSize: '0.92rem', color: 'var(--color-text-title)' }}>CuraAI Clinical Agent</strong>
                <div style={{ fontSize: '0.72rem', color: 'var(--color-secondary)' }}>● Online & Ready to triage</div>
              </div>
            </div>

            {/* Direct Directory Bypass Button */}
            <Link
              to="/patient/find-doctors"
              className="btn btn-secondary"
              style={{ fontSize: '0.78rem', padding: '5px 10px' }}
            >
              <span>{language === 'bn' ? 'সরাসরি ডাক্তার খুঁজুন' : 'Skip to Directory'}</span>
              <ArrowRightIcon size={12} />
            </Link>
          </div>

          {/* Chat Messages Scrollable Area */}
          <div
            style={{
              flex: 1,
              padding: '1.25rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              backgroundColor: 'var(--color-bg-card)',
            }}
          >
            {messages.map((m) => {
              const isAi = m.sender === 'ai'
              return (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    justifyContent: isAi ? 'flex-start' : 'flex-end',
                    gap: '8px',
                  }}
                >
                  {isAi && (
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        fontSize: '0.75rem',
                      }}
                    >
                      AI
                    </div>
                  )}

                  <div
                    style={{
                      maxWidth: '75%',
                      padding: '10px 14px',
                      borderRadius: isAi ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                      backgroundColor: isAi
                        ? m.isEmergency
                          ? '#fee2e2'
                          : 'var(--color-bg-card-alt)'
                        : 'var(--color-primary)',
                      color: isAi
                        ? m.isEmergency
                          ? '#991b1b'
                          : 'var(--color-text-title)'
                        : '#ffffff',
                      border: isAi && m.isEmergency ? '1px solid #fca5a5' : '1px solid var(--color-border)',
                      fontSize: '0.88rem',
                      lineHeight: 1.5,
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <div>{m.text}</div>
                    <div
                      style={{
                        fontSize: '0.68rem',
                        marginTop: '4px',
                        textAlign: 'right',
                        opacity: 0.7,
                      }}
                    >
                      {m.time}
                    </div>
                  </div>

                  {!isAi && (
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-secondary)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <UserIcon size={14} />
                    </div>
                  )}
                </div>
              )
            })}

            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                <span className="inline-dot" />
                <span>CuraAI is analyzing clinical criteria...</span>
              </div>
            )}
          </div>

          {/* Quick Suggested Symptom Prompts */}
          <div
            style={{
              padding: '8px 12px',
              borderTop: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-bg-card-alt)',
              display: 'flex',
              gap: '6px',
              overflowX: 'auto',
            }}
          >
            {SUGGESTED_PROMPTS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => handleSelectPrompt(p)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '9999px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-bg-card)',
                  color: 'var(--color-text-body)',
                  fontSize: '0.75rem',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <SparklesIcon size={12} className="text-teal" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          {/* Text Input Row */}
          <form
            onSubmit={handleSendMessage}
            style={{
              padding: '10px 14px',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              gap: '8px',
              backgroundColor: 'var(--color-bg-card)',
            }}
          >
            <input
              type="text"
              className="form-input"
              placeholder={
                language === 'bn'
                  ? 'আপনার কোনো লক্ষণ বা কষ্ট বিস্তারিত লিখুন...'
                  : 'Describe how you feel (e.g., headache for 2 days, persistent rash)...'
              }
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              style={{ flex: 1, fontSize: '0.88rem' }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!inputMessage.trim() || isTyping}
              style={{ padding: '8px 14px' }}
            >
              <SendIcon size={16} />
              <span>Send</span>
            </button>
          </form>
        </div>

        {/* Right Column: Symptom Summary & Recommended Specialist Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Triage Summary Card */}
          <div className="dashboard-card">
            <h3 className="dashboard-card-title" style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>
              {language === 'bn' ? 'লক্ষণ সারাংশ প্যানেল' : 'Symptom Summary Panel'}
            </h3>

            {extractedSymptoms.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1rem' }}>
                {extractedSymptoms.map((s, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-sky-light)',
                      color: 'var(--color-primary)',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      border: '1px solid var(--color-primary-border)',
                    }}
                  >
                    ✓ {s}
                  </span>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                {language === 'bn'
                  ? 'কোনো লক্ষণ এখনো শনাক্ত করা হয়নি। চ্যাট শুরু করুন বা বামে প্রম্পট চাপুন।'
                  : 'No symptoms logged yet. Chat with CuraAI or click a suggested prompt to begin.'}
              </p>
            )}

            {/* Recommended Specialty Box */}
            <div
              style={{
                marginTop: '1rem',
                padding: '12px',
                backgroundColor: 'var(--color-bg-card-alt)',
                borderRadius: '8px',
                border: '1px solid var(--color-border)',
              }}
            >
              <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                {language === 'bn' ? 'সুপারিশকৃত চিকিৎসা বিভাগ' : 'Recommended Specialty'}
              </span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-primary)', marginTop: '2px' }}>
                {recommendedSpecialty || 'Family Medicine & Primary Care'}
              </div>

              <Link
                to={`/patient/find-doctors?specialty=${encodeURIComponent(
                  recommendedSpecialty || 'Family Medicine'
                )}`}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  marginTop: '10px',
                  justifyContent: 'center',
                  fontSize: '0.82rem',
                  padding: '8px',
                }}
              >
                <SearchIcon size={14} />
                <span>{language === 'bn' ? 'মিল থাকা ডাক্তার দেখুন' : 'Browse Matching Doctors'}</span>
              </Link>
            </div>
          </div>

          {/* Emergency Safety Guidance Card */}
          <div
            className="dashboard-card"
            style={{
              backgroundColor: '#fff7ed',
              borderColor: '#fed7aa',
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#c2410c', fontWeight: 700, marginBottom: '6px' }}>
              <ShieldCheckIcon size={18} />
              <span>{language === 'bn' ? 'জরুরি রেড-ফ্ল্যাগ গাইড' : 'When to Seek Immediate Care'}</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#9a3412', lineHeight: 1.5, margin: 0 }}>
              If you experience crushing chest pain, difficulty speaking, sudden weakness on one side, or uncontrollable bleeding, do not wait for virtual consultation. Call <strong>999</strong> immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
