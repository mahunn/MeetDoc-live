import { useState, useEffect } from 'react'
import {
  CloseIcon,
  VideoIcon,
  ShieldCheckIcon,
  CreditCardIcon,
  ClockIcon,
  AlertCircleIcon,
} from '../Icons'
import { BkashBirdMark, BkashLogo } from './BkashLogo'
import type { Doctor } from '../../types/doctor'
import { useLanguage } from '../../context/useLanguage'
import { useApp } from '../../context/AppContext'
import {
  createBkashPaymentSession,
  fetchBkashStatus,
  isPaymentGatewayConfigured,
  type BkashGatewayStatus,
} from '../../lib/paymentGateway'
import { formatTime12Hour } from '../../utils/scheduleUtils'

const SANDBOX_TEST_WALLETS = ['01929918378', '01770618576', '01877722345', '01619777282'] as const

interface BookingPaymentModalProps {
  doctor: Doctor
  date: string
  time: string
  onClose: () => void
  onSuccess: (appointmentRef: string, paymentNotice?: string) => void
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
  const [phoneNumber, setPhoneNumber] = useState(currentPatient?.phone || '')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bkashStatus, setBkashStatus] = useState<BkashGatewayStatus>({
    provider: 'bKash',
    configured: false,
    settlementConfigured: false,
    mode: 'sandbox',
  })

  useEffect(() => {
    let active = true
    void fetchBkashStatus().then((status) => {
      if (active) setBkashStatus(status)
    })
    return () => {
      active = false
    }
  }, [])

  const isBkashReady = paymentMethod === 'bKash' && bkashStatus.configured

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

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const res = await bookAppointment({
      doctorId: doctor.id,
      date,
      time,
      reason: reason.trim() || 'Telemedicine health consultation',
      symptoms: selectedSymptoms,
      paymentMethod,
      customerPhone: phoneNumber.trim() || undefined,
    })

    setIsSubmitting(false)

    if (res.success && (res.customId || res.appointmentId)) {
      if (isBkashReady && res.appointmentId) {
        try {
          setIsSubmitting(true)
          const checkout = await createBkashPaymentSession({
            appointmentId: res.appointmentId,
            customId: res.customId,
            amount: doctor.consultationFee,
            payerReference: phoneNumber.trim() || currentPatient?.phone || undefined,
            callbackOrigin: window.location.origin,
          })
          window.location.assign(checkout.bkashURL)
          return
        } catch (bkashErr) {
          setIsSubmitting(false)
          setError(
            `${bkashErr instanceof Error ? bkashErr.message : 'Unable to launch bKash checkout.'} ` +
              `Your slot (${res.customId || res.appointmentId}) is reserved with payment status PENDING.`
          )
          return
        }
      }
      onSuccess(res.customId || res.appointmentId || '', res.paymentNotice)
    } else {
      setError(res.error || 'Failed to complete booking.')
    }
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
                {language === 'bn'
                  ? 'অ্যাপয়েন্টমেন্ট ও পেমেন্ট নিশ্চিতকরণ'
                  : 'Confirm Appointment & Checkout'}
              </h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                {language === 'bn'
                  ? 'অনলাইন এইচডি ভিডিও কনসালটেশন (২০ মিনিট)'
                  : 'Online Telehealth Consultation (20 mins)'}
              </span>
            </div>
          </div>
          <button type="button" className="btn btn-ghost" style={{ padding: '6px' }} onClick={onClose}>
            <CloseIcon size={20} />
          </button>
        </div>

        <form onSubmit={(e) => void handleConfirmBooking(e)}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Summary strip */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-bg-card-alt)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div>
                <strong style={{ fontSize: '0.95rem', color: 'var(--color-text-title)' }}>
                  {doctorName}
                </strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  {doctorSpecialty}
                </div>
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--color-primary)',
                    fontWeight: 600,
                    marginTop: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <ClockIcon size={14} />
                  <span>
                    {date} • {formatTime12Hour(time)} (20 min)
                  </span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                  Consultation Fee
                </div>
                <strong style={{ fontSize: '1.25rem', color: 'var(--color-primary)' }}>
                  {doctor.currency}
                  {doctor.consultationFee}
                </strong>
              </div>
            </div>

            {/* Payment gateway status notice */}
            {isBkashReady ? (
              <div className="bkash-status-banner">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BkashLogo size="sm" language={language} />
                    <span className="bkash-mode-pill">
                      {bkashStatus.mode === 'live'
                        ? language === 'bn'
                          ? 'লাইভ চেকআউট'
                          : 'Live Checkout'
                        : language === 'bn'
                        ? 'স্যান্ডবক্স চেকআউট'
                        : 'Tokenized Checkout • Sandbox'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 600, opacity: 0.9 }}>
                    {language === 'bn' ? 'তাৎক্ষণিক যাচাইকরণ' : 'Instant Verification'}
                  </span>
                </div>
                <div style={{ lineHeight: 1.45 }}>
                  {language === 'bn'
                    ? `নিশ্চিত করলে আপনার স্লট সংরক্ষিত হবে এবং ৳${doctor.consultationFee} পরিশোধের জন্য অফিসিয়াল বিকাশ পেমেন্ট পেজে নিয়ে যাওয়া হবে।`
                    : `Confirming reserves your slot and redirects you to the official bKash gateway to authorize ৳${doctor.consultationFee}. Your appointment is marked PAID automatically upon verification.`}
                </div>
                {bkashStatus.mode === 'sandbox' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '6px',
                      paddingTop: '6px',
                      borderTop: '1px dashed rgba(226, 19, 110, 0.28)',
                      fontSize: '0.73rem',
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>Sandbox Wallets:</span>
                    {SANDBOX_TEST_WALLETS.map((wallet) => (
                      <button
                        key={wallet}
                        type="button"
                        className="bkash-sandbox-chip"
                        onClick={() => setPhoneNumber(wallet)}
                        title="Click to use this official bKash sandbox test wallet"
                      >
                        {wallet}
                      </button>
                    ))}
                    <span style={{ opacity: 0.85 }}>• OTP: 123456 • PIN: 12121</span>
                  </div>
                )}
              </div>
            ) : (
              !isPaymentGatewayConfigured && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#fef3c7',
                    border: '1px solid #f59e0b',
                    color: '#92400e',
                    fontSize: '0.8rem',
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'flex-start',
                  }}
                >
                  <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    {paymentMethod === 'bKash' ? (
                      <>
                        <strong>bKash Gateway Offline:</strong> Confirming will reserve this slot in Supabase with{' '}
                        <code>payment_status = PENDING</code> until bKash credentials are connected.
                      </>
                    ) : (
                      <>
                        <strong>Reserve Only ({paymentMethod}):</strong> Direct online checkout is currently active for{' '}
                        <strong>bKash</strong>. Confirming with {paymentMethod} reserves your slot with{' '}
                        <code>payment_status = PENDING</code>, and you can pay with bKash anytime from My Appointments.
                      </>
                    )}
                  </span>
                </div>
              )
            )}

            {error && (
              <div
                role="alert"
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  backgroundColor: '#fee2e2',
                  border: '1px solid #fca5a5',
                  color: '#991b1b',
                  fontSize: '0.84rem',
                }}
              >
                {error}
              </div>
            )}

            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>
                Reason for Visit
              </label>
              <textarea
                rows={2}
                required
                className="form-input"
                placeholder="Describe your main symptoms or health concern..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>
                Common Symptoms (Optional)
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {commonSymptoms.map((sym) => {
                  const active = selectedSymptoms.includes(sym)
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => toggleSymptom(sym)}
                      className={`filter-btn-pill ${active ? 'active' : ''}`}
                      style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                    >
                      {sym}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CreditCardIcon size={14} />
                <span>{language === 'bn' ? 'পেমেন্ট মাধ্যম নির্বাচন করুন' : 'Preferred Payment Method'}</span>
              </label>
              <div className="bkash-method-grid">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bKash')}
                  className={`payment-method-card is-bkash ${paymentMethod === 'bKash' ? 'active' : ''}`}
                >
                  <BkashLogo size="sm" language={language} />
                  <span className="payment-method-sub">
                    {bkashStatus.configured
                      ? language === 'bn'
                        ? 'সরাসরি পেমেন্ট'
                        : 'Instant Checkout'
                      : 'Reserve Slot'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Nagad')}
                  className={`payment-method-card ${paymentMethod === 'Nagad' ? 'active' : ''}`}
                >
                  <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                    {language === 'bn' ? 'নগদ' : 'Nagad'}
                  </span>
                  <span className="payment-method-sub">
                    {language === 'bn' ? 'শুধু স্লট রিজার্ভ' : 'Reserve Only'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Visa/Mastercard')}
                  className={`payment-method-card ${paymentMethod === 'Visa/Mastercard' ? 'active' : ''}`}
                >
                  <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>Visa / Card</span>
                  <span className="payment-method-sub">
                    {language === 'bn' ? 'শুধু স্লট রিজার্ভ' : 'Reserve Only'}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: 600 }}>
                {paymentMethod === 'bKash'
                  ? language === 'bn'
                    ? 'বিকাশ ওয়ালেট / মোবাইল নম্বর'
                    : 'bKash Wallet / Contact Number'
                  : language === 'bn'
                  ? 'যোগাযোগ / মোবাইল নম্বর'
                  : 'Contact / Wallet Phone Number'}
              </label>
              <input
                type="tel"
                className="form-input"
                placeholder="01XXXXXXXXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.78rem',
                color: 'var(--color-text-muted)',
              }}
            >
              <ShieldCheckIcon size={16} className="text-teal" />
              <span>
                Slot concurrency and double-booking prevention are enforced atomically in PostgreSQL.
              </span>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className={isBkashReady ? 'btn btn-bkash' : 'btn btn-primary'}
              disabled={isSubmitting}
            >
              {isBkashReady && <BkashBirdMark size={18} tone="white" />}
              <span>
                {isSubmitting
                  ? isBkashReady
                    ? language === 'bn'
                      ? 'বিকাশে রিডাইরেক্ট হচ্ছে...'
                      : 'Redirecting to bKash...'
                    : 'Booking in Supabase...'
                  : isBkashReady
                  ? language === 'bn'
                    ? `বিকাশে পেমেন্ট (${doctor.currency}${doctor.consultationFee})`
                    : `Pay with bKash (${doctor.currency}${doctor.consultationFee})`
                  : isPaymentGatewayConfigured
                  ? `Pay & Book (${doctor.currency}${doctor.consultationFee})`
                  : `Reserve Slot (Pending Payment)`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
