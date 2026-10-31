import { useState } from 'react'
import {
  CloseIcon,
  VideoIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
} from '../Icons'
import type { Doctor } from '../../types/doctor'
import { useLanguage } from '../../context/useLanguage'
import { useApp } from '../../context/AppContext'

interface BookingPaymentModalProps {
  doctor: Doctor
  date: string
  time: string
  onClose: () => void
  onSuccess: (appointmentId: string) => void
}

export const BookingPaymentModal: React.FC<BookingPaymentModalProps> = ({
  doctor,
  date,
  time,
  onClose,
  onSuccess,
}) => {
  const { language } = useLanguage()
  const { bookAppointment, currentPatient } = useApp()

  const [reason, setReason] = useState('')
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Visa/Mastercard'>('bKash')
  const [phoneNumber, setPhoneNumber] = useState('01712-345678')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const commonSymptoms = [
    'Fever',
    'Headache',
    'Cough & Cold',
    'Skin Rash',
    'Stomach Ache',
    'Fatigue',
    'Dizziness',
    'Anxiety',
  ]

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    )
  }

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    // Simulate short network delay for realism
    setTimeout(() => {
      const res = bookAppointment({
        doctorId: doctor.id,
        date,
        time,
        reason: reason || 'Telemedicine health consultation',
        symptoms: selectedSymptoms,
        paymentMethod,
      })

      if (res.success && res.appointmentId) {
        setIsSubmitting(false)
        onSuccess(res.appointmentId)
      } else {
        setIsSubmitting(false)
        setError(res.error || 'Failed to complete booking.')
      }
    }, 600)
  }

  const doctorName = language === 'bn' ? doctor.nameBn : doctor.name
  const doctorSpecialty = language === 'bn' ? doctor.specialtyBn : doctor.specialty

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '580px' }}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'var(--color-primary-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary)',
              }}
            >
              <VideoIcon size={20} />
            </div>
            <div>
              <h3 className="modal-title">
                {language === 'bn' ? 'অ্যাপয়েন্টমেন্ট ও পেমেন্ট নিশ্চিতকরণ' : 'Confirm Appointment & Payment'}
              </h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                {language === 'bn' ? 'অনলাইন এইচডি ভিডিও কনসালটেশন' : 'Online HD Telehealth Consultation'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '6px' }}
            onClick={onClose}
            aria-label="Close modal"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleConfirmBooking}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Appointment Details Summary Card */}
            <div
              style={{
                backgroundColor: 'var(--color-bg-card-alt)',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '1px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <strong style={{ fontSize: '1rem', color: 'var(--color-text-title)' }}>{doctorName}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{doctorSpecialty}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {doctor.currency}{doctor.consultationFee}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                    {language === 'bn' ? 'মোট ফি (BDT)' : 'Standard Fee'}
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  paddingTop: '8px',
                  borderTop: '1px dashed var(--color-border)',
                  fontSize: '0.85rem',
                  color: 'var(--color-text-title)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ClockIcon size={16} className="text-teal" />
                  <span>
                    <strong>{date}</strong> at <strong>{time}</strong>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheckIcon size={16} className="text-teal" />
                  <span>Patient: <strong>{currentPatient.name}</strong></span>
                </div>
              </div>
            </div>

            {/* Reason for Visit */}
            <div>
              <label className="form-label" style={{ fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                {language === 'bn' ? 'পরামর্শের মূল কারণ (সংক্ষেপে):' : 'Reason for Consultation:'}
              </label>
              <input
                type="text"
                className="form-input"
                placeholder={
                  language === 'bn'
                    ? 'যেমন: গত ৩ দিন ধরে জ্বর ও সর্দি...'
                    : 'e.g., Persistent dry cough, seasonal allergy review...'
                }
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            {/* Quick Symptom Chips */}
            <div>
              <label className="form-label" style={{ fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                {language === 'bn' ? 'লক্ষণসমূহ বেছে নিন (ঐচ্ছিক):' : 'Select Symptoms (Optional):'}
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {commonSymptoms.map((sym) => {
                  const isChecked = selectedSymptoms.includes(sym)
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        fontSize: '0.78rem',
                        fontWeight: isChecked ? 600 : 400,
                        backgroundColor: isChecked ? 'var(--color-primary)' : 'var(--color-bg-card-alt)',
                        color: isChecked ? '#ffffff' : 'var(--color-text-body)',
                        border: isChecked ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {isChecked ? '✓ ' : '+ '}
                      {sym}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Mock Payment Selector */}
            <div>
              <label className="form-label" style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                {language === 'bn' ? 'সিমুলেটেড পেমেন্ট পদ্ধতি নির্বাচন করুন:' : 'Select Mock Payment Gateway:'}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bKash')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '8px',
                    border: paymentMethod === 'bKash' ? '2px solid #e2136e' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'bKash' ? '#fdf2f8' : 'var(--color-bg-card)',
                    color: paymentMethod === 'bKash' ? '#be185d' : 'var(--color-text-title)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', opacity: 0.8 }}>Bangladesh</div>
                  bKash
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Nagad')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '8px',
                    border: paymentMethod === 'Nagad' ? '2px solid #f97316' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'Nagad' ? '#fff7ed' : 'var(--color-bg-card)',
                    color: paymentMethod === 'Nagad' ? '#c2410c' : 'var(--color-text-title)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', opacity: 0.8 }}>Bangladesh</div>
                  Nagad
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Visa/Mastercard')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '8px',
                    border: paymentMethod === 'Visa/Mastercard' ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                    backgroundColor: paymentMethod === 'Visa/Mastercard' ? 'var(--color-primary-light)' : 'var(--color-bg-card)',
                    color: paymentMethod === 'Visa/Mastercard' ? 'var(--color-primary)' : 'var(--color-text-title)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', opacity: 0.8 }}>Card</div>
                  Visa / Master
                </button>
              </div>
            </div>

            {/* Simulated Payment Account input */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                {paymentMethod === 'Visa/Mastercard'
                  ? 'Simulated Card Number (Demo prefilled):'
                  : `${paymentMethod} Mobile Wallet Number (Demo prefilled):`}
              </label>
              <input
                type="text"
                className="form-input"
                value={paymentMethod === 'Visa/Mastercard' ? '4111 •••• •••• 8821' : phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>

            {/* Disclaimer pill */}
            <div
              style={{
                padding: '8px 12px',
                backgroundColor: 'var(--color-sky-light)',
                border: '1px solid var(--color-primary-border)',
                borderRadius: '8px',
                fontSize: '0.78rem',
                color: 'var(--color-text-body)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <CreditCardIcon size={16} className="text-teal" />
              <span>
                {language === 'bn'
                  ? 'এটি একটি ডেমো সিমুলেশন। কোনো আসল অর্থ কর্তন করা হবে না।'
                  : 'Demonstration mock payment: No live gateway or real funds will be charged.'}
              </span>
            </div>

            {error && (
              <div
                style={{
                  padding: '8px 12px',
                  backgroundColor: '#fee2e2',
                  border: '1px solid #fca5a5',
                  borderRadius: '8px',
                  fontSize: '0.82rem',
                  color: '#991b1b',
                }}
              >
                {error}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              <CheckCircleIcon size={16} />
              <span>
                {isSubmitting
                  ? language === 'bn'
                    ? 'প্রক্রিয়াধীন...'
                    : 'Processing...'
                  : language === 'bn'
                  ? `নিশ্চিত করুন (${doctor.currency}${doctor.consultationFee})`
                  : `Pay & Confirm (${doctor.currency}${doctor.consultationFee})`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

