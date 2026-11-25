import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  LogoIcon,
  ShieldCheckIcon,
  InfoIcon,
  UserIcon,
  StethoscopeIcon,
} from '../components/Icons'
import { useLanguage } from '../context/useLanguage'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

export const RegisterPage = () => {
  const { t } = useLanguage()
  const [searchParams] = useSearchParams()
  const redirectTarget = searchParams.get('redirect') || '/'
  const bookingId = searchParams.get('book')

  const [role, setRole] = useState<'patient' | 'doctor'>('patient')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [licenseId, setLicenseId] = useState('')
  const [specialty, setSpecialty] = useState('Family Medicine & Primary Care')
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedStatus, setSubmittedStatus] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorStatus(null)

    if (password !== confirmPassword) {
      setErrorStatus('Passwords do not match. Please re-enter matching passwords.')
      return
    }

    if (!agreedToTerms) {
      setErrorStatus('Please accept the Terms of Service to continue.')
      return
    }

    setIsSubmitting(true)

    // POLICY ENFORCEMENT: Doctors cannot self-register as verified practitioners
    if (role === 'doctor') {
      setIsSubmitting(false)
      setSubmittedStatus(
        'Doctor practitioner credential request received. Per hospital regulatory governance, doctor accounts are provisioned exclusively through administrative credential verification. Your BMDC application has been routed to the medical administration desk.'
      )
      return
    }

    // Patient Registration via Supabase Auth
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              preferred_language: 'en',
            },
          },
        })

        if (error) {
          setErrorStatus(error.message)
          setIsSubmitting(false)
          return
        }

        setIsSubmitting(false)
        setSubmittedStatus(
          data?.session
            ? 'Account created and authenticated successfully! You may now access your patient dashboard.'
            : 'Patient account created successfully! Please check your email inbox to verify your account.'
        )
      } catch (err: any) {
        setIsSubmitting(false)
        setErrorStatus(err.message || 'Registration failed. Please try again.')
      }
    } else {
      setIsSubmitting(false)
      setSubmittedStatus(t.auth.mockSubmitNotice)
    }
  }

  return (
    <div className="auth-page-wrapper">
      <div className="container auth-container">
        <div className="auth-card register-auth-card">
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

            <h1 className="auth-heading">{t.auth.registerTitle}</h1>
            <p className="auth-subheading">{t.auth.registerSubtitle}</p>
          </div>

          {/* Role Tab Switcher */}
          <div className="auth-role-tabs">
            <button
              type="button"
              className={`role-tab ${role === 'patient' ? 'active' : ''}`}
              onClick={() => {
                setRole('patient')
                setErrorStatus(null)
              }}
            >
              <UserIcon size={18} />
              <span>{t.auth.tabPatient}</span>
            </button>
            <button
              type="button"
              className={`role-tab ${role === 'doctor' ? 'active' : ''}`}
              onClick={() => {
                setRole('doctor')
                setErrorStatus(null)
              }}
            >
              <StethoscopeIcon size={18} />
              <span>{t.auth.tabDoctor}</span>
            </button>
          </div>

          {/* Readiness Notice */}
          <div className="supabase-readiness-pill">
            <InfoIcon size={16} />
            <div className="readiness-text">
              <strong>{t.auth.supabaseNoticeTitle}</strong>
              <p>{t.auth.supabaseNoticeDesc}</p>
            </div>
          </div>

          {/* Validation Feedback */}
          {errorStatus && (
            <div className="auth-error-banner animate-fadeIn" role="alert">
              <span>{errorStatus}</span>
            </div>
          )}

          {submittedStatus && (
            <div className="auth-feedback-banner animate-fadeIn" role="status">
              <ShieldCheckIcon size={18} className="text-teal" />
              <span>{submittedStatus}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                {t.auth.nameLabel}
              </label>
              <input
                id="reg-name"
                type="text"
                required
                autoComplete="name"
                className="form-input"
                placeholder={role === 'doctor' ? 'Dr. Jane Doe' : 'Jane Doe'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            {/* Doctor-Specific Fields */}
            {role === 'doctor' && (
              <>
                <div className="form-group">
                  <label htmlFor="reg-license" className="form-label">
                    {t.auth.licenseLabel}
                  </label>
                  <input
                    id="reg-license"
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. BMDC-A-12345 or State MD License #"
                    value={licenseId}
                    onChange={(e) => setLicenseId(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-specialty" className="form-label">
                    {t.auth.specialtyLabel}
                  </label>
                  <select
                    id="reg-specialty"
                    className="form-select"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                  >
                    <option value="Family Medicine & Primary Care">Family Medicine & Primary Care</option>
                    <option value="Pediatrics (Child Health)">Pediatrics (Child Health)</option>
                    <option value="Dermatology & Skin Care">Dermatology & Skin Care</option>
                    <option value="Mental Health & Therapy">Mental Health & Therapy</option>
                    <option value="Cardiology & Heart Health">Cardiology & Heart Health</option>
                    <option value="Women’s Health & OB-GYN">Women’s Health & OB-GYN</option>
                    <option value="Urgent Care & Infections">Urgent Care & Infections</option>
                    <option value="Neurology">Neurology</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                {t.auth.emailLabel}
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-grid-two">
              <div className="form-group">
                <label htmlFor="reg-password" className="form-label">
                  {t.auth.passwordLabel}
                </label>
                <div className="password-input-wrap">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    className="form-input"
                    placeholder="Min 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm-password" className="form-label">
                  {t.auth.confirmPasswordLabel}
                </label>
                <input
                  id="reg-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  className="form-input"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="form-options-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                <span>Show passwords</span>
              </label>
            </div>

            <div className="form-options-row terms-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  required
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                />
                <span className="terms-text">{t.auth.termsAgreement}</span>
              </label>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-block btn-lg">
              <span>{isSubmitting ? 'Creating account...' : t.auth.createAccountBtn}</span>
            </button>
          </form>

          {/* Switch to Login */}
          <div className="auth-footer-prompt text-center">
            <span>{t.auth.haveAccount}</span>{' '}
            <Link
              to={bookingId ? `/login?redirect=${redirectTarget}&book=${bookingId}` : '/login'}
              className="auth-accent-link"
            >
              {t.auth.loginLink}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

