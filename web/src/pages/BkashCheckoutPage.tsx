import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ShieldCheckIcon, LockIcon, PhoneIcon, CheckCircleIcon } from '../components/Icons'
import { confirmBkashSandboxPayment } from '../lib/paymentGateway'
import { useApp } from '../context/AppContext'

type Step = 'wallet' | 'otp' | 'pin' | 'done'

function maskWallet(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 7) return phone
  return `${digits.slice(0, 3)} ** *** ${digits.slice(-3)}`
}

export const BkashCheckoutPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { refreshAllData } = useApp()

  const paymentID = searchParams.get('paymentID') || ''
  const appointmentId = searchParams.get('appointmentId') || ''
  const customId = searchParams.get('customId') || 'MeetDoc Booking'
  const amount = searchParams.get('amount') || '0'
  const initialPhone = searchParams.get('phone') || ''
  const source = searchParams.get('source') === 'mobile' ? 'mobile' : 'web'

  const [step, setStep] = useState<Step>('wallet')
  const [walletNumber, setWalletNumber] = useState(initialPhone)
  const [otp, setOtp] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [completedInfo, setCompletedInfo] = useState<{
    trxID: string
    mobileRedirectUrl?: string | null
  } | null>(null)

  const handleCancel = () => {
    if (source === 'mobile') {
      const params = new URLSearchParams({ status: 'cancel' })
      if (appointmentId) params.set('appointmentId', appointmentId)
      if (customId) params.set('customId', customId)
      window.location.assign(`com.meetdoc.meetdocmobile://payment-callback?${params.toString()}`)
      return
    }
    const params = new URLSearchParams({ status: 'cancel' })
    if (appointmentId) params.set('appointmentId', appointmentId)
    if (customId) params.set('customId', customId)
    navigate(`/payment/bkash/callback?${params.toString()}`, { replace: true })
  }

  const handleWalletNext = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const digits = walletNumber.replace(/[\s+-]/g, '')
    if (!/^\d{10,15}$/.test(digits)) {
      setError('Please enter a valid bKash mobile number (e.g., 01XXXXXXXXX).')
      return
    }
    setStep('otp')
  }

  const handleOtpNext = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (otp.trim() !== '123456') {
      setError('Invalid verification code. Enter 123456 to continue.')
      return
    }
    setStep('pin')
  }

  const handlePinConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (pin.trim() !== '12345') {
      setError('Invalid bKash PIN. Enter 12345 to authorize payment.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await confirmBkashSandboxPayment({
        paymentID,
        appointmentId: appointmentId || undefined,
        customId,
        walletNumber: walletNumber.trim(),
        otp: otp.trim(),
        pin: pin.trim(),
      })

      if (source === 'mobile') {
        setCompletedInfo({
          trxID: result.trxID,
          mobileRedirectUrl: result.mobileRedirectUrl,
        })
        setStep('done')
        if (result.mobileRedirectUrl) {
          window.location.assign(result.mobileRedirectUrl)
        }
        return
      }

      await refreshAllData()
      const params = new URLSearchParams({
        status: 'success',
        trxID: result.trxID,
        paymentID: result.paymentID,
      })
      if (appointmentId) params.set('appointmentId', appointmentId)
      if (result.merchantInvoiceNumber || customId) {
        params.set('customId', result.merchantInvoiceNumber || customId)
      }
      if (result.amount || amount) {
        params.set('amount', result.amount || amount)
      }
      params.set('settled', result.settled ? 'true' : 'false')
      if (result.settlementNotice) {
        params.set('notice', result.settlementNotice)
      }
      navigate(`/payment/bkash/callback?${params.toString()}`, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete bKash payment.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 16px',
        background: 'linear-gradient(180deg, #fdf2f8 0%, #f8fafc 100%)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#ffffff',
          borderRadius: '18px',
          overflow: 'hidden',
          boxShadow: '0 20px 50px -15px rgba(226, 19, 110, 0.25)',
          border: '1px solid #fbcfe8',
        }}
      >
        {/* bKash Header */}
        <div
          style={{
            background: '#ffffff',
            padding: '18px 20px 14px',
            borderBottom: '3px solid #e2136e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontWeight: 900,
                fontSize: '1.35rem',
                color: '#e2136e',
                letterSpacing: '-0.03em',
              }}
            >
              bKash
            </span>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                background: '#fdf2f8',
                color: '#be185d',
                border: '1px solid #f9a8d4',
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              Sandbox
            </span>
          </div>
          <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
            Payment Gateway
          </span>
        </div>

        {/* Merchant Summary Bar */}
        <div
          style={{
            padding: '14px 20px',
            background: '#fafafa',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
              MeetDoc Telehealth
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Invoice: {customId}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>
              Total
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
              ৳{amount}
            </div>
          </div>
        </div>

        {/* Pink Interactive Form Body */}
        <div
          style={{
            background: '#e2136e',
            padding: '26px 22px 24px',
            color: '#ffffff',
          }}
        >
          {error && (
            <div
              role="alert"
              style={{
                background: 'rgba(255,255,255,0.95)',
                color: '#b91c1c',
                padding: '10px 12px',
                borderRadius: '10px',
                fontSize: '0.82rem',
                fontWeight: 600,
                marginBottom: '16px',
              }}
            >
              {error}
            </div>
          )}

          {step === 'wallet' && (
            <form onSubmit={handleWalletNext}>
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '4px' }}>
                  Your bKash Account Number
                </div>
                <div style={{ fontSize: '0.76rem', opacity: 0.9 }}>
                  Enter any mobile number to proceed
                </div>
              </div>

              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '16px',
                }}
              >
                <span style={{ position: 'absolute', left: '12px', color: '#94a3b8' }}>
                  <PhoneIcon size={16} />
                </span>
                <input
                  type="tel"
                  required
                  autoFocus
                  placeholder="e.g 01XXXXXXXXX"
                  value={walletNumber}
                  onChange={(e) => setWalletNumber(e.target.value)}
                  style={{
                    width: '100%',
                    height: '44px',
                    borderRadius: '8px',
                    border: 'none',
                    padding: '0 14px 0 38px',
                    fontSize: '0.95rem',
                    color: '#0f172a',
                    background: '#ffffff',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ fontSize: '0.72rem', opacity: 0.9, textAlign: 'center', marginBottom: '18px' }}>
                Sandbox test OTP: <strong>123456</strong> • PIN: <strong>12345</strong>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={handleCancel}
                  style={{
                    height: '42px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.18)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                  }}
                >
                  CLOSE
                </button>
                <button
                  type="submit"
                  style={{
                    height: '42px',
                    borderRadius: '8px',
                    background: '#ffffff',
                    color: '#e2136e',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                  }}
                >
                  CONFIRM
                </button>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleOtpNext}>
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '4px' }}>
                  Enter Verification Code
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.92 }}>
                  Sent to {maskWallet(walletNumber)} (Use <strong>123456</strong>)
                </div>
              </div>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                placeholder="Enter 6-digit OTP (123456)"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                style={{
                  width: '100%',
                  height: '44px',
                  borderRadius: '8px',
                  border: 'none',
                  padding: '0 14px',
                  fontSize: '1rem',
                  letterSpacing: '0.2em',
                  textAlign: 'center',
                  color: '#0f172a',
                  background: '#ffffff',
                  outline: 'none',
                  marginBottom: '18px',
                }}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setStep('wallet')
                  }}
                  style={{
                    height: '42px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.18)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                  }}
                >
                  BACK
                </button>
                <button
                  type="submit"
                  style={{
                    height: '42px',
                    borderRadius: '8px',
                    background: '#ffffff',
                    color: '#e2136e',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                  }}
                >
                  CONFIRM
                </button>
              </div>
            </form>
          )}

          {step === 'pin' && (
            <form onSubmit={(e) => void handlePinConfirm(e)}>
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '4px' }}>
                  Enter PIN of Your bKash Account
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.92 }}>
                  {maskWallet(walletNumber)} • Use PIN <strong>12345</strong>
                </div>
              </div>

              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '18px',
                }}
              >
                <span style={{ position: 'absolute', left: '12px', color: '#94a3b8' }}>
                  <LockIcon size={16} />
                </span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={5}
                  required
                  autoFocus
                  placeholder="Enter 5-digit PIN (12345)"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  style={{
                    width: '100%',
                    height: '44px',
                    borderRadius: '8px',
                    border: 'none',
                    padding: '0 14px 0 38px',
                    fontSize: '1rem',
                    letterSpacing: '0.25em',
                    textAlign: 'center',
                    color: '#0f172a',
                    background: '#ffffff',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setError(null)
                    setStep('otp')
                  }}
                  style={{
                    height: '42px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.18)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                  }}
                >
                  BACK
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    height: '42px',
                    borderRadius: '8px',
                    background: '#ffffff',
                    color: '#e2136e',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                  }}
                >
                  {isSubmitting ? 'PROCESSING...' : 'CONFIRM'}
                </button>
              </div>
            </form>
          )}

          {step === 'done' && completedInfo && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', marginBottom: '10px' }}>
                <CheckCircleIcon size={34} />
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '6px' }}>
                Payment Verified!
              </div>
              <div style={{ fontSize: '0.84rem', opacity: 0.95, marginBottom: '16px' }}>
                TrxID: <strong>{completedInfo.trxID}</strong>
              </div>
              {completedInfo.mobileRedirectUrl && (
                <a
                  href={completedInfo.mobileRedirectUrl}
                  style={{
                    display: 'inline-block',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    background: '#ffffff',
                    color: '#e2136e',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                  }}
                >
                  Return to MeetDoc App
                </a>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 18px',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '0.75rem',
            color: '#64748b',
          }}
        >
          <ShieldCheckIcon size={14} />
          <span>Secured by MeetDoc bKash Sandbox Checkout</span>
        </div>
      </div>
    </div>
  )
}
