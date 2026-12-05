import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon } from '../components/Icons'
import { confirmBkashSandboxPayment } from '../lib/paymentGateway'
import { useApp } from '../context/AppContext'

type Step = 'wallet' | 'otp' | 'pin' | 'done'

function maskWallet(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 7) return phone
  return `${digits.slice(0, 3)} ** *** ${digits.slice(-3)}`
}

function formatAmount(raw: string): string {
  const parsed = Number.parseFloat(raw)
  if (!Number.isFinite(parsed)) return raw
  return parsed.toLocaleString('en-BD', {
    minimumFractionDigits: parsed % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })
}

const BkashBirdLogo = () => (
  <svg width="42" height="36" viewBox="0 0 64 56" fill="none" aria-hidden="true">
    {/* Iconic multi-faceted origami bird emblem */}
    <polygon points="31,26 11,4 28,15" fill="#E2136E" />
    <polygon points="31,26 28,15 49,17" fill="#C20E5E" />
    <polygon points="49,17 59,20 45,27" fill="#E2136E" />
    <polygon points="31,26 49,17 45,27" fill="#D11165" />
    <polygon points="31,26 45,27 25,40" fill="#E2136E" />
    <polygon points="31,26 25,40 16,32" fill="#B10C54" />
    <polygon points="25,40 16,32 10,48" fill="#E2136E" />
    <polygon points="25,40 38,38 19,52" fill="#9E0B4A" />
  </svg>
)

const MerchantCartIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E2136E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="9" cy="20" r="1.5" />
    <circle cx="18" cy="20" r="1.5" />
    <path d="M2.5 3.5h3l2.2 11.2a1.5 1.5 0 0 0 1.5 1.3h8.8a1.5 1.5 0 0 0 1.45-1.15L21 7.5H6.3" />
  </svg>
)

const HotlinePhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#E2136E" aria-hidden="true">
    <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
  </svg>
)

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
  const [resendNotice, setResendNotice] = useState<string | null>(null)
  const [showTerms, setShowTerms] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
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
      setError('Please enter a valid bKash Account number.')
      return
    }
    setIsTransitioning(true)
    window.setTimeout(() => {
      setIsTransitioning(false)
      setResendNotice(null)
      setStep('otp')
    }, 350)
  }

  const handleOtpNext = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (otp.trim() !== '123456') {
      setError('Invalid verification code. Please check and try again.')
      return
    }
    setIsTransitioning(true)
    window.setTimeout(() => {
      setIsTransitioning(false)
      setStep('pin')
    }, 350)
  }

  const handlePinConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (pin.trim() !== '12345') {
      setError('Invalid bKash PIN. Please try again.')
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

  const isBusy = isTransitioning || isSubmitting
  const currentFormId =
    step === 'wallet' ? 'bkash-wallet-form' : step === 'otp' ? 'bkash-otp-form' : 'bkash-pin-form'
  const isConfirmActive =
    (step === 'wallet' && walletNumber.trim().length > 0) ||
    (step === 'otp' && otp.trim().length > 0) ||
    (step === 'pin' && pin.trim().length > 0)

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f2f3f5',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 14px',
        fontFamily: "'Roboto', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* Official bKash PGW Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
          background: '#ffffff',
          borderRadius: '4px',
          overflow: 'hidden',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
          border: '1px solid #e5e7eb',
        }}
      >
        {/* Top White Logo Header */}
        <div
          style={{
            background: '#ffffff',
            padding: '18px 20px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            borderBottom: '2.5px solid #e2136e',
          }}
        >
          <span
            style={{
              fontSize: '1.75rem',
              fontWeight: 700,
              color: '#e2136e',
              letterSpacing: '-0.03em',
              lineHeight: 1,
            }}
          >
            bKash
          </span>
          <BkashBirdLogo />
        </div>

        {/* Merchant Summary Row */}
        <div
          style={{
            background: '#ffffff',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            borderBottom: '1px solid #ececec',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '1px solid #e5e7eb',
                background: '#fafafa',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <MerchantCartIcon />
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: '#222222',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                MeetDoc Telehealth
              </div>
              <div
                style={{
                  fontSize: '0.73rem',
                  color: '#757575',
                  marginTop: '2px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Invoice: {customId}
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: '1.22rem',
              fontWeight: 500,
              color: '#222222',
              flexShrink: 0,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            ৳{formatAmount(amount)}
          </div>
        </div>

        {/* Main Magenta Interactive Area with Origami Facet Texture */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#e2136e',
            backgroundImage:
              'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 48%, rgba(0,0,0,0.09) 100%), linear-gradient(225deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 55%)',
            padding: '34px 28px 30px',
            minHeight: '220px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            color: '#ffffff',
          }}
        >
          {/* Decorative geometric facets mimicking official bKash PGW background */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 220"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              opacity: 0.12,
            }}
          >
            <polygon points="0,0 165,0 85,115 0,90" fill="#ffffff" />
            <polygon points="400,0 265,0 340,120 400,70" fill="#000000" />
            <polygon points="150,220 290,115 400,220" fill="#ffffff" />
            <polygon points="0,150 110,120 155,220 0,220" fill="#000000" />
          </svg>

          <div style={{ position: 'relative', zIndex: 1 }}>
            {error && (
              <div
                role="alert"
                style={{
                  background: '#ffffff',
                  color: '#c62828',
                  padding: '9px 12px',
                  borderRadius: '3px',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  textAlign: 'center',
                  marginBottom: '16px',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.14)',
                }}
              >
                {error}
              </div>
            )}

            {step === 'wallet' && (
              <form id="bkash-wallet-form" onSubmit={handleWalletNext}>
                <label
                  htmlFor="bkash-wallet-input"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    fontSize: '0.94rem',
                    fontWeight: 400,
                    marginBottom: '14px',
                    color: '#ffffff',
                  }}
                >
                  Your bKash Account number
                </label>

                <input
                  id="bkash-wallet-input"
                  type="tel"
                  required
                  autoFocus
                  disabled={isBusy}
                  placeholder="e.g 01XXXXXXXXX"
                  value={walletNumber}
                  onChange={(e) => {
                    setError(null)
                    setWalletNumber(e.target.value)
                  }}
                  style={{
                    width: '100%',
                    height: '40px',
                    borderRadius: '2px',
                    border: 'none',
                    padding: '0 14px',
                    fontSize: '0.95rem',
                    textAlign: 'center',
                    color: '#222222',
                    background: '#ffffff',
                    outline: 'none',
                    boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.15)',
                  }}
                />

                <p
                  style={{
                    marginTop: '16px',
                    fontSize: '0.75rem',
                    lineHeight: 1.45,
                    textAlign: 'center',
                    color: 'rgba(255, 255, 255, 0.94)',
                  }}
                >
                  By clicking on <strong>Confirm</strong>, you are agreeing to the{' '}
                  <button
                    type="button"
                    onClick={() => setShowTerms((prev) => !prev)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#ffffff',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      fontSize: 'inherit',
                      fontWeight: 500,
                    }}
                  >
                    terms &amp; conditions
                  </button>
                </p>

                {showTerms && (
                  <div
                    style={{
                      marginTop: '10px',
                      padding: '8px 10px',
                      borderRadius: '3px',
                      background: 'rgba(0, 0, 0, 0.18)',
                      fontSize: '0.72rem',
                      lineHeight: 1.4,
                      textAlign: 'center',
                    }}
                  >
                    MeetDoc bKash Sandbox Checkout authorizes test consultation payments and records a verified transaction receipt in Supabase. No real BDT funds are debited.
                  </div>
                )}
              </form>
            )}

            {step === 'otp' && (
              <form id="bkash-otp-form" onSubmit={handleOtpNext}>
                <label
                  htmlFor="bkash-otp-input"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    fontSize: '0.9rem',
                    fontWeight: 400,
                    lineHeight: 1.4,
                    marginBottom: '14px',
                    color: '#ffffff',
                  }}
                >
                  Enter verification code sent to {maskWallet(walletNumber)}
                </label>

                <input
                  id="bkash-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  autoFocus
                  disabled={isBusy}
                  placeholder="bKash Verification Code"
                  value={otp}
                  onChange={(e) => {
                    setError(null)
                    setOtp(e.target.value)
                  }}
                  style={{
                    width: '100%',
                    height: '40px',
                    borderRadius: '2px',
                    border: 'none',
                    padding: '0 14px',
                    fontSize: '0.96rem',
                    letterSpacing: otp ? '0.2em' : 'normal',
                    textAlign: 'center',
                    color: '#222222',
                    background: '#ffffff',
                    outline: 'none',
                    boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.15)',
                  }}
                />

                <div
                  style={{
                    marginTop: '14px',
                    fontSize: '0.76rem',
                    textAlign: 'center',
                    color: 'rgba(255, 255, 255, 0.94)',
                  }}
                >
                  Didn&apos;t receive code?{' '}
                  <button
                    type="button"
                    onClick={() => setResendNotice('Verification code resent.')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#ffffff',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      fontSize: 'inherit',
                      fontWeight: 600,
                    }}
                  >
                    Resend Code
                  </button>
                  {resendNotice && (
                    <div style={{ marginTop: '6px', fontSize: '0.72rem', opacity: 0.92 }}>
                      {resendNotice}
                    </div>
                  )}
                </div>
              </form>
            )}

            {step === 'pin' && (
              <form id="bkash-pin-form" onSubmit={(e) => void handlePinConfirm(e)}>
                <label
                  htmlFor="bkash-pin-input"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    fontSize: '0.9rem',
                    fontWeight: 400,
                    lineHeight: 1.4,
                    marginBottom: '14px',
                    color: '#ffffff',
                  }}
                >
                  Enter PIN of your bKash Account number ({maskWallet(walletNumber)})
                </label>

                <input
                  id="bkash-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={5}
                  required
                  autoFocus
                  disabled={isBusy}
                  placeholder="Enter PIN"
                  value={pin}
                  onChange={(e) => {
                    setError(null)
                    setPin(e.target.value)
                  }}
                  style={{
                    width: '100%',
                    height: '40px',
                    borderRadius: '2px',
                    border: 'none',
                    padding: '0 14px',
                    fontSize: '1rem',
                    letterSpacing: pin ? '0.28em' : 'normal',
                    textAlign: 'center',
                    color: '#222222',
                    background: '#ffffff',
                    outline: 'none',
                    boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.15)',
                  }}
                />
              </form>
            )}

            {step === 'done' && completedInfo && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', marginBottom: '10px' }}>
                  <CheckCircleIcon size={34} />
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>
                  Payment Successful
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
                      borderRadius: '3px',
                      background: '#ffffff',
                      color: '#e2136e',
                      fontWeight: 700,
                      fontSize: '0.86rem',
                    }}
                  >
                    Return to MeetDoc App
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Classic bKash Flush Split Action Bar (CLOSE | CONFIRM) */}
        {step !== 'done' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              borderTop: '1px solid #d9d9d9',
            }}
          >
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                setError(null)
                if (step === 'wallet') {
                  handleCancel()
                } else if (step === 'otp') {
                  setStep('wallet')
                } else {
                  setStep('otp')
                }
              }}
              style={{
                height: '48px',
                border: 'none',
                borderRight: '1px solid #c9cbce',
                background: '#d1d3d4',
                color: '#414042',
                fontSize: '0.84rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                cursor: isBusy ? 'not-allowed' : 'pointer',
              }}
            >
              {step === 'wallet' ? 'CLOSE' : 'BACK'}
            </button>
            <button
              type="submit"
              form={currentFormId}
              disabled={isBusy}
              style={{
                height: '48px',
                border: 'none',
                background: isConfirmActive ? '#c2105f' : '#d1d3d4',
                color: isConfirmActive ? '#ffffff' : '#6d6e71',
                fontSize: '0.84rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                cursor: isBusy ? 'wait' : 'pointer',
                transition: 'background-color 150ms ease, color 150ms ease',
              }}
            >
              {isBusy ? 'PROCESSING...' : 'CONFIRM'}
            </button>
          </div>
        )}

        {/* Official-Style bKash Hotline Footer */}
        <div
          style={{
            background: '#ffffff',
            padding: '13px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            borderTop: '1px solid #f0f0f0',
          }}
        >
          <span
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: '#fdf2f8',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HotlinePhoneIcon />
          </span>
          <span
            style={{
              fontSize: '0.98rem',
              fontWeight: 700,
              color: '#e2136e',
              letterSpacing: '0.02em',
            }}
          >
            16247
          </span>
        </div>
      </div>

      {/* Discreet Sandbox Test Credentials Caption Outside the Gateway Card */}
      <div
        style={{
          marginTop: '14px',
          fontSize: '0.75rem',
          color: '#6b7280',
          textAlign: 'center',
        }}
      >
        Sandbox Test Mode • Any phone number • OTP: <strong>123456</strong> • PIN:{' '}
        <strong>12345</strong>
      </div>
    </div>
  )
}
