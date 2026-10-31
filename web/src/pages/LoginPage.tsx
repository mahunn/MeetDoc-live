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
import type { Role } from '../types/models'

export const LoginPage = () => {
  const { t, language } = useLanguage()
  const { setCurrentRole } = useApp()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialRole = (searchParams.get('role') as Role) || 'patient'

  const [selectedRole, setSelectedRole] = useState<Role>(initialRole)
  const [email, setEmail] = useState('anisur.rahman@example.com')
  const [password, setPassword] = useState('demo123456')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)

  const handleRoleChange = (role: Role) => {
    setSelectedRole(role)
    if (role === 'patient') {
      setEmail('anisur.rahman@example.com')
    } else if (role === 'doctor') {
      setEmail('dr.rafiqul@meetdoc.com.bd')
    } else {
      setEmail('admin@meetdoc.com.bd')
    }
  }

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setCurrentRole(selectedRole)
    if (selectedRole === 'patient') {
      navigate('/patient/dashboard')
    } else if (selectedRole === 'doctor') {
      navigate('/doctor/dashboard')
    } else {
      navigate('/admin/dashboard')
    }
  }

  const handleDirectRoleJump = (role: Role) => {
    setCurrentRole(role)
    if (role === 'patient') navigate('/patient/dashboard')
    else if (role === 'doctor') navigate('/doctor/dashboard')
    else navigate('/admin/dashboard')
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

            <button type="submit" className="btn btn-primary btn-block btn-lg" style={{ gap: '8px' }}>
              <span>
                {language === 'bn'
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
