import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  LogoIcon,
  UserIcon,
  StethoscopeIcon,
  AwardIcon,
  ArrowRightIcon,
  SparklesIcon,
} from '../components/Icons'
import { useLanguage } from '../context/useLanguage'
import { useApp } from '../context/AppContext'
import { supabase, isSupabaseConfigured, isDemoLoginEnabled } from '../lib/supabase'
import type { Role } from '../types/models'

const DEMO_CREDENTIALS: Record<Role, { email: string; pass: string }> = {
  patient: {
    email: 'patient.demo@meetdoc.com.bd',
    pass: 'Demo@MeetDoc2026!',
  },
  doctor: {
    email: 'doctor.demo@meetdoc.com.bd',
    pass: 'Demo@MeetDoc2026!',
  },
  admin: {
    email: 'admin.demo@meetdoc.com.bd',
    pass: 'Demo@MeetDoc2026!',
  },
}

export const LoginPage = () => {
  const { t, language } = useLanguage()
  const { setCurrentRole } = useApp()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialRole = (searchParams.get('role') as Role) || 'patient'

  const [selectedRole, setSelectedRole] = useState<Role>(initialRole)
  const [email, setEmail] = useState(DEMO_CREDENTIALS[initialRole].email)
  const [password, setPassword] = useState(DEMO_CREDENTIALS[initialRole].pass)
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleRoleChange = (role: Role) => {
    setSelectedRole(role)
    setErrorMessage(null)
    setEmail(DEMO_CREDENTIALS[role].email)
    setPassword(DEMO_CREDENTIALS[role].pass)
  }

  const navigateToDashboard = (role: Role) => {
    setCurrentRole(role)
    if (role === 'patient') {
      navigate('/patient/dashboard')
    } else if (role === 'doctor') {
      navigate('/doctor/dashboard')
    } else {
      navigate('/admin/dashboard')
    }
  }

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setErrorMessage(null)
    setIsLoading(true)

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error) {
          // If in development demo mode and accounts are not yet provisioned in cloud, fallback gracefully
          if (isDemoLoginEnabled && (email.includes('demo') || email.includes('meetdoc'))) {
            navigateToDashboard(selectedRole)
            return
          }
          setErrorMessage(error.message)
          setIsLoading(false)
          return
        }

        // Fetch user profile role from database
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single()

        const userRole = (profile?.role as Role) || selectedRole
        navigateToDashboard(userRole)
      } catch (err: any) {
        if (isDemoLoginEnabled) {
          navigateToDashboard(selectedRole)
        } else {
          setErrorMessage(err.message || 'Authentication failed. Please check credentials.')
          setIsLoading(false)
        }
      }
    } else {
      // Local development fallback
      navigateToDashboard(selectedRole)
    }
  }

  const handleDirectRoleJump = async (role: Role) => {
    setSelectedRole(role)
    setEmail(DEMO_CREDENTIALS[role].email)
    setPassword(DEMO_CREDENTIALS[role].pass)

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: DEMO_CREDENTIALS[role].email,
          password: DEMO_CREDENTIALS[role].pass,
        })
        if (!error && data?.user) {
          navigateToDashboard(role)
          return
        }
      } catch {
        // Fallback to role jump
      }
    }
    navigateToDashboard(role)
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
            <p className="auth-subheading">
              {language === 'bn'
                ? 'ডেমো অ্যাকাউন্টে তাৎক্ষণিক প্রবেশ করতে আপনার পছন্দমতো রোল নির্বাচন করুন।'
                : 'Select a role below for instant demo access without credentials.'}
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div className="demo-role-selector-wrap" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label" style={{ fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
              {language === 'bn' ? 'ব্যবহারকারী রোল নির্বাচন করুন:' : 'Select Demo User Role:'}
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
                background: 'var(--color-bg-card-alt)',
                padding: '4px',
                borderRadius: '12px',
              }}
            >
              <button
                type="button"
                onClick={() => handleRoleChange('patient')}
                className={`filter-btn-pill ${selectedRole === 'patient' ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px 8px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                }}
              >
                <UserIcon size={16} />
                <span>{t.dashboard.rolePatient}</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('doctor')}
                className={`filter-btn-pill ${selectedRole === 'doctor' ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px 8px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                }}
              >
                <StethoscopeIcon size={16} />
                <span>{t.dashboard.roleDoctor}</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('admin')}
                className={`filter-btn-pill ${selectedRole === 'admin' ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px 8px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                }}
              >
                <AwardIcon size={16} />
                <span>{t.dashboard.roleAdmin}</span>
              </button>
            </div>
          </div>

          {/* Quick Demo Access Pill */}
          <div
            style={{
              padding: '10px 14px',
              background: 'var(--color-sky-light)',
              borderRadius: '10px',
              border: '1px solid var(--color-primary-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '1.25rem',
              fontSize: '0.85rem',
              color: 'var(--color-text-body)',
            }}
          >
            <SparklesIcon size={18} className="text-teal" />
            <span>
              {language === 'bn'
                ? `বর্তমান মোড: ${selectedRole === 'patient' ? 'রোগী ড্যাশবোর্ড' : selectedRole === 'doctor' ? 'চিকিৎসক ড্যাশবোর্ড' : 'অ্যাডমিন কনসোল'} (কোনো পাসওয়ার্ড লাগবে না)`
                : `Target: ${selectedRole.toUpperCase()} Dashboard. No password required for demo.`}
            </span>
          </div>

          {errorMessage && (
            <div
              style={{
                padding: '10px 14px',
                backgroundColor: '#fee2e2',
                border: '1px solid #fca5a5',
                borderRadius: '8px',
                color: '#991b1b',
                fontSize: '0.85rem',
                marginBottom: '1rem',
              }}
              role="alert"
            >
              {errorMessage}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                {t.auth.emailLabel}
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <div className="label-with-link">
                <label htmlFor="login-password" className="form-label">
                  {t.auth.passwordLabel}
                </label>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  (Demo: pre-filled)
                </span>
              </div>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="form-input"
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

            <button type="submit" disabled={isLoading} className="btn btn-primary btn-block btn-lg" style={{ gap: '8px' }}>
              <span>
                {isLoading
                  ? (language === 'bn' ? 'যাচাই করা হচ্ছে...' : 'Authenticating...')
                  : language === 'bn'
                  ? `${selectedRole === 'patient' ? 'রোগী' : selectedRole === 'doctor' ? 'ডাক্তার' : 'অ্যাডমিন'} হিসেবে প্রবেশ করুন`
                  : `Enter as ${selectedRole.toUpperCase()}`}
              </span>
              <ArrowRightIcon size={18} />
            </button>
          </form>

          {/* Quick Instant Jump Cards */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, display: 'block', marginBottom: '0.75rem', textAlign: 'center' }}>
              {language === 'bn' ? '১-ক্লিক ডেমো সরাসরি অ্যাক্সেস' : '1-Click Direct Demo Launch'}
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '8px 4px', textAlign: 'center', justifyContent: 'center' }}
                onClick={() => handleDirectRoleJump('patient')}
              >
                👤 {t.dashboard.rolePatient}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '8px 4px', textAlign: 'center', justifyContent: 'center' }}
                onClick={() => handleDirectRoleJump('doctor')}
              >
                🩺 {t.dashboard.roleDoctor}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '8px 4px', textAlign: 'center', justifyContent: 'center' }}
                onClick={() => handleDirectRoleJump('admin')}
              >
                🛡️ {t.dashboard.roleAdmin}
              </button>
            </div>
          </div>

          {/* Return to Public Home */}
          <div className="auth-footer-prompt text-center" style={{ marginTop: '1.25rem' }}>
            <Link to="/" className="auth-accent-link">
              ← {t.dashboard.backToHome}
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
