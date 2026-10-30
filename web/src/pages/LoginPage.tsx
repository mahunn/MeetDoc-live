import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  LogoIcon,
  ShieldCheckIcon,
  InfoIcon,
} from '../components/Icons'
import { useLanguage } from '../context/useLanguage'

export const LoginPage = () => {
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const redirectTarget = searchParams.get('redirect') || '/'
  const bookingId = searchParams.get('book')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [submittedStatus, setSubmittedStatus] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Validation check
    if (!email || !password) return

    /**
     * ========================================================================
     * SUPABASE INTEGRATION HOOK
     * ========================================================================
     * In Phase 3, this handler connects directly to Supabase client:
     * const { data, error } = await supabase.auth.signInWithPassword({
     *   email,
     *   password,
     * })
     * ========================================================================
     */
    setSubmittedStatus(t.auth.mockSubmitNotice)
  }

  return (
    <div className="auth-page-wrapper">
      <div className="container auth-container">
        <div className="auth-card">
          {/* Header */}
          <div className="auth-card-header text-center">
            <Link to="/" className="auth-brand" aria-label="MeetDoc Home">
              <LogoIcon size={40} />
              <div className="brand-text">
                <span className="brand-title">
                  Meet<span className="brand-accent">Doc</span>
                </span>
                <span className="brand-tag">{t.nav.brandTag}</span>
              </div>
            </Link>

            <h1 className="auth-heading">{t.auth.loginTitle}</h1>
            <p className="auth-subheading">{t.auth.loginSubtitle}</p>
          </div>

          {/* Booking Context Banner (if user came from doctor card) */}
          {bookingId && (
            <div className="booking-intent-banner">
              <ShieldCheckIcon size={18} className="text-teal" />
              <span>Sign in to complete your appointment booking slot.</span>
            </div>
          )}

          {/* Readiness Notice */}
          <div className="supabase-readiness-pill">
            <InfoIcon size={16} />
            <div className="readiness-text">
              <strong>{t.auth.supabaseNoticeTitle}</strong>
              <p>{t.auth.supabaseNoticeDesc}</p>
            </div>
          </div>

          {/* Submission Notice Banner */}
          {submittedStatus && (
            <div className="auth-feedback-banner animate-fadeIn" role="status">
              <ShieldCheckIcon size={18} className="text-teal" />
              <span>{submittedStatus}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                {t.auth.emailLabel}
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <div className="label-with-link">
                <label htmlFor="login-password" className="form-label">
                  {t.auth.passwordLabel}
                </label>
                <button
                  type="button"
                  className="btn-inline-link"
                  onClick={() => alert('Password reset will be sent through Supabase Auth.')}
                >
                  {t.auth.forgotPassword}
                </button>
              </div>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="form-options-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>{t.auth.rememberMe}</span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg">
              <span>{t.auth.signInBtn}</span>
            </button>
          </form>

          {/* Switch to Register */}
          <div className="auth-footer-prompt text-center">
            <span>{t.auth.noAccount}</span>{' '}
            <Link
              to={bookingId ? `/register?redirect=${redirectTarget}&book=${bookingId}` : '/register'}
              className="auth-accent-link"
            >
              {t.auth.registerLink}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

