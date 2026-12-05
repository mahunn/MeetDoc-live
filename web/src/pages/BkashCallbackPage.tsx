import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircleIcon, AlertCircleIcon, ClockIcon, ArrowRightIcon } from '../components/Icons'
import { BkashBirdMark, BkashLogo } from '../components/common/BkashLogo'
import {
  createBkashPaymentSession,
  executeBkashPaymentSession,
  type BkashPaymentPurpose,
} from '../lib/paymentGateway'
import { useApp } from '../context/AppContext'
import { useLanguage } from '../context/useLanguage'

type CallbackViewState =
  | { kind: 'verifying' }
  | {
      kind: 'success'
      trxID: string
      amount?: string
      customId?: string
      settled: boolean
      settlementNotice?: string | null
    }
  | { kind: 'cancelled'; customId?: string; message: string }
  | { kind: 'error'; customId?: string; message: string }

export const BkashCallbackPage = () => {
  const [searchParams] = useSearchParams()
  const { refreshAllData, currentPatient } = useApp()
  const { language } = useLanguage()
  const executedRef = useRef(false)

  const paymentID = searchParams.get('paymentID') || ''
  const status = (searchParams.get('status') || '').toLowerCase()
  const appointmentId = searchParams.get('appointmentId') || ''
  const customId = searchParams.get('customId') || undefined
  const existingTrxId = searchParams.get('trxID') || ''
  const queryAmount = searchParams.get('amount') || undefined
  const queryMessage = searchParams.get('message') || ''
  const paymentPurpose: BkashPaymentPurpose =
    searchParams.get('purpose') === 'RESCHEDULING_FEE' ? 'RESCHEDULING_FEE' : 'ALL'

  const [copiedTrx, setCopiedTrx] = useState(false)
  const [isRetrying, setIsRetrying] = useState(false)
  const [retryError, setRetryError] = useState<string | null>(null)

  const [viewState, setViewState] = useState<CallbackViewState>(() => {
    if (existingTrxId && status === 'success') {
      return {
        kind: 'success',
        trxID: existingTrxId,
        amount: queryAmount,
        customId,
        settled: true,
      }
    }
    if (status === 'cancel' || status === 'cancelled') {
      return {
        kind: 'cancelled',
        customId,
        message:
          'You cancelled the bKash checkout. Your appointment slot remains reserved with payment status PENDING.',
      }
    }
    if (status === 'failure' || status === 'failed') {
      return {
        kind: 'error',
        customId,
        message:
          queryMessage ||
          'bKash could not authorize the payment. Your appointment slot remains reserved with payment status PENDING.',
      }
    }
    if (!paymentID) {
      return {
        kind: 'error',
        customId,
        message: 'Missing bKash paymentID in callback URL.',
      }
    }
    return { kind: 'verifying' }
  })

  useEffect(() => {
    if (viewState.kind !== 'verifying' || executedRef.current) return
    executedRef.current = true

    void (async () => {
      try {
        const res = await executeBkashPaymentSession({
          paymentID,
          appointmentId: appointmentId || undefined,
          paymentPurpose,
        })
        await refreshAllData()
        setViewState({
          kind: 'success',
          trxID: res.trxID,
          amount: res.amount || queryAmount,
          customId: customId || res.merchantInvoiceNumber || undefined,
          settled: res.settled,
          settlementNotice: res.settlementNotice,
        })
      } catch (err) {
        setViewState({
          kind: 'error',
          customId,
          message:
            err instanceof Error
              ? err.message
              : 'Unable to verify bKash payment execution. Please check your appointments.',
        })
      }
    })()
  }, [appointmentId, customId, paymentID, paymentPurpose, queryAmount, refreshAllData, viewState.kind])

  const handleCopyTrx = async (trxID: string) => {
    try {
      await navigator.clipboard.writeText(trxID)
      setCopiedTrx(true)
      window.setTimeout(() => setCopiedTrx(false), 1800)
    } catch {
      // Clipboard unavailable in insecure contexts
    }
  }

  const handleRetryPayment = async () => {
    if (!appointmentId) return
    setRetryError(null)
    setIsRetrying(true)
    try {
      const checkout = await createBkashPaymentSession({
        appointmentId,
        customId,
        amount: queryAmount ? Number(queryAmount) : paymentPurpose === 'RESCHEDULING_FEE' ? 300 : 1,
        paymentPurpose,
        payerReference: currentPatient?.phone || undefined,
        callbackOrigin: window.location.origin,
      })
      window.location.assign(checkout.bkashURL)
    } catch (err) {
      setIsRetrying(false)
      setRetryError(
        err instanceof Error ? err.message : 'Unable to start a new bKash checkout session.'
      )
    }
  }

  return (
    <div className="auth-page-wrapper">
      <div className="container auth-container">
        <div className="auth-card" style={{ maxWidth: '520px', padding: '28px 26px', textAlign: 'center' }}>
          {/* Branded bKash Header */}
          <div className="bkash-callback-brand-bar">
            <BkashLogo size="md" language={language} />
            <span className="bkash-mode-pill">Tokenized Checkout</span>
          </div>

          {viewState.kind === 'verifying' && (
            <>
              <div className="auth-modal-icon-wrap" style={{ background: '#fff1f7', color: '#e2136e' }}>
                <ClockIcon size={26} />
              </div>
              <h1 className="auth-heading">
                {language === 'bn' ? 'বিকাশ পেমেন্ট যাচাই হচ্ছে...' : 'Verifying bKash Payment...'}
              </h1>
              <p className="auth-subheading" style={{ marginTop: '8px' }}>
                {language === 'bn'
                  ? 'বিকাশ থেকে আপনার লেনদেন নিশ্চিত করা হচ্ছে এবং অ্যাপয়েন্টমেন্ট আপডেট হচ্ছে। অনুগ্রহ করে ট্যাবটি বন্ধ করবেন না।'
                  : 'Confirming your transaction with bKash and updating your MeetDoc appointment ledger. Please do not close this tab.'}
              </p>
            </>
          )}

          {viewState.kind === 'success' && (
            <>
              <div className="auth-modal-icon-wrap" style={{ background: '#dcfce7', color: '#15803d' }}>
                <CheckCircleIcon size={28} />
              </div>
              <h1 className="auth-heading">
                {language === 'bn' ? 'বিকাশ পেমেন্ট সম্পন্ন হয়েছে' : 'bKash Payment Confirmed'}
              </h1>
              <p className="auth-subheading" style={{ marginTop: '8px', marginBottom: '18px' }}>
                {paymentPurpose === 'RESCHEDULING_FEE'
                  ? language === 'bn'
                    ? 'আপনার রিস্কেডিউলিং ফি বিকাশের মাধ্যমে সফলভাবে পরিশোধ হয়েছে।'
                    : 'Your appointment rescheduling fee has been verified by bKash.'
                  : language === 'bn'
                  ? 'আপনার কনসালটেশন ফি বিকাশের মাধ্যমে সফলভাবে পরিশোধ হয়েছে।'
                  : 'Your consultation payment has been verified by bKash.'}
              </p>
              <div
                style={{
                  textAlign: 'left',
                  background: 'var(--color-bg-page)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  marginBottom: '20px',
                  fontSize: '0.86rem',
                }}
              >
                <div className="bkash-receipt-row">
                  <span style={{ color: 'var(--color-text-muted)' }}>Payment Method</span>
                  <BkashLogo size="sm" language={language} />
                </div>
                <div className="bkash-receipt-row">
                  <span style={{ color: 'var(--color-text-muted)' }}>Payment For</span>
                  <strong>
                    {paymentPurpose === 'RESCHEDULING_FEE'
                      ? language === 'bn'
                        ? 'রিস্কেডিউলিং ফি'
                        : 'Rescheduling Fee'
                      : language === 'bn'
                      ? 'কনসালটেশন ও অ্যাপয়েন্টমেন্ট ফি'
                      : 'Appointment Fee'}
                  </strong>
                </div>
                <div className="bkash-receipt-row">
                  <span style={{ color: 'var(--color-text-muted)' }}>bKash TrxID</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <code style={{ fontWeight: 700, fontSize: '0.86rem' }}>{viewState.trxID}</code>
                    <button
                      type="button"
                      onClick={() => void handleCopyTrx(viewState.trxID)}
                      className="bkash-sandbox-chip"
                      style={{ fontFamily: 'inherit', fontSize: '0.7rem' }}
                    >
                      {copiedTrx ? 'Copied' : 'Copy'}
                    </button>
                  </span>
                </div>
                {viewState.customId && (
                  <div className="bkash-receipt-row">
                    <span style={{ color: 'var(--color-text-muted)' }}>Appointment Ref</span>
                    <strong>{viewState.customId}</strong>
                  </div>
                )}
                {viewState.amount && (
                  <div className="bkash-receipt-row">
                    <span style={{ color: 'var(--color-text-muted)' }}>Amount Paid</span>
                    <strong style={{ color: '#e2136e', fontSize: '0.96rem' }}>৳{viewState.amount} BDT</strong>
                  </div>
                )}
                <div className="bkash-receipt-row">
                  <span style={{ color: 'var(--color-text-muted)' }}>Ledger Status</span>
                  <strong style={{ color: viewState.settled ? '#15803d' : '#b45309' }}>
                    {viewState.settled ? 'PAID (Verified in Supabase)' : 'Verified (Pending Settlement)'}
                  </strong>
                </div>
                {!viewState.settled && viewState.settlementNotice && (
                  <div style={{ color: '#92400e', fontSize: '0.78rem', marginTop: '8px' }}>
                    {viewState.settlementNotice}
                  </div>
                )}
              </div>
              <Link to="/patient/appointments" className="btn btn-primary w-full">
                <span>{language === 'bn' ? 'আমার অ্যাপয়েন্টমেন্ট দেখুন' : 'View My Appointments'}</span>
                <ArrowRightIcon size={16} />
              </Link>
            </>
          )}

          {(viewState.kind === 'cancelled' || viewState.kind === 'error') && (
            <>
              <div className="auth-modal-icon-wrap" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                <AlertCircleIcon size={28} />
              </div>
              <h1 className="auth-heading">
                {viewState.kind === 'cancelled'
                  ? language === 'bn'
                    ? 'বিকাশ পেমেন্ট বাতিল করা হয়েছে'
                    : 'bKash Payment Cancelled'
                  : language === 'bn'
                  ? 'বিকাশ পেমেন্ট সম্পন্ন হয়নি'
                  : 'bKash Payment Not Completed'}
              </h1>
              <p className="auth-subheading" style={{ marginTop: '8px', marginBottom: '16px' }}>
                {viewState.message}
              </p>

              {viewState.kind === 'error' && (
                <div
                  className="bkash-status-banner"
                  style={{ textAlign: 'left', marginBottom: '16px', fontSize: '0.77rem' }}
                >
                  <div>
                    <strong>Sandbox Tip:</strong> If bKash reported a locked public wallet, retry with another official
                    test wallet (<code>01929918378</code>, <code>01770618576</code>, <code>01877722345</code>, or{' '}
                    <code>01619777282</code> — OTP <code>123456</code>, PIN <code>12121</code>).
                  </div>
                </div>
              )}

              {retryError && (
                <div
                  role="alert"
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#fee2e2',
                    border: '1px solid #fca5a5',
                    color: '#991b1b',
                    fontSize: '0.82rem',
                    marginBottom: '14px',
                    textAlign: 'left',
                  }}
                >
                  {retryError}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {appointmentId && (
                  <button
                    type="button"
                    className="btn btn-bkash w-full"
                    disabled={isRetrying}
                    onClick={() => void handleRetryPayment()}
                  >
                    <BkashBirdMark size={18} tone="white" />
                    <span>
                      {isRetrying
                        ? language === 'bn'
                          ? 'বিকাশে রিডাইরেক্ট হচ্ছে...'
                          : 'Launching bKash Checkout...'
                        : language === 'bn'
                        ? 'আবার বিকাশে চেষ্টা করুন'
                        : 'Retry Payment with bKash'}
                    </span>
                  </button>
                )}
                <Link to="/patient/appointments" className="btn btn-primary w-full">
                  <span>{language === 'bn' ? 'আমার অ্যাপয়েন্টমেন্টে যান' : 'Go to My Appointments'}</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link to="/doctors" className="btn btn-secondary w-full">
                  <span>{language === 'bn' ? 'চিকিৎসক খুঁজুন' : 'Browse Doctors'}</span>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
