import { useState } from 'react'
import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom'
import {
  LogoIcon,
  LayoutDashboardIcon,
  SearchIcon,
  CalendarIcon,
  BotIcon,
  FileTextIcon,
  BellIcon,
  UserIcon,
  StethoscopeIcon,
  ClockIcon,
  UsersIcon,
  VideoIcon,
  DollarSignIcon,
  StarIcon,
  ShieldCheckIcon,
  ActivityIcon,
  SunIcon,
  MoonIcon,
  GlobeIcon,
  LogOutIcon,
  MenuIcon,
  CloseIcon,
  ArrowRightIcon,
  type IconProps,
} from '../components/Icons'
import { useLanguage } from '../context/useLanguage'
import { useTheme } from '../context/useTheme'
import { useApp } from '../context/AppContext'
import type { Role } from '../types/models'

export const DashboardLayout = () => {
  const { t, language, setLanguage } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const {
    currentRole,
    setCurrentRole,
    currentPatient,
    currentDoctor,
    unreadNotificationCount,
  } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  // Determine active role from path if user navigated directly
  let activeRole: Role = currentRole
  if (location.pathname.startsWith('/doctor')) activeRole = 'doctor'
  else if (location.pathname.startsWith('/admin')) activeRole = 'admin'
  else if (location.pathname.startsWith('/patient')) activeRole = 'patient'

  const handleRoleSwitch = (newRole: Role) => {
    setCurrentRole(newRole)
    if (newRole === 'patient') navigate('/patient/dashboard')
    else if (newRole === 'doctor') navigate('/doctor/dashboard')
    else navigate('/admin/dashboard')
    setMobileSidebarOpen(false)
  }

  const handleSignOut = () => {
    navigate('/login')
  }

  interface NavItem {
    to: string
    label: string
    icon: React.ComponentType<IconProps>
    badge?: number
  }

  // Navigation configurations
  const patientNav: NavItem[] = [
    { to: '/patient/dashboard', label: t.dashboard.overview, icon: LayoutDashboardIcon },
    { to: '/patient/find-doctors', label: t.dashboard.findDoctors, icon: SearchIcon },
    { to: '/patient/appointments', label: t.dashboard.appointments, icon: CalendarIcon },
    { to: '/patient/ai-assistant', label: t.dashboard.aiAssistant, icon: BotIcon },
    { to: '/patient/medical-records', label: t.dashboard.medicalRecords, icon: FileTextIcon },
    {
      to: '/patient/notifications',
      label: t.dashboard.notifications,
      icon: BellIcon,
      badge: unreadNotificationCount > 0 ? unreadNotificationCount : undefined,
    },
    { to: '/patient/profile', label: t.dashboard.profile, icon: UserIcon },
  ]

  const doctorNav: NavItem[] = [
    { to: '/doctor/dashboard', label: t.dashboard.overview, icon: LayoutDashboardIcon },
    { to: '/doctor/schedule', label: t.dashboard.schedule, icon: CalendarIcon },
    { to: '/doctor/appointments', label: t.dashboard.appointments, icon: ClockIcon },
    { to: '/doctor/patients', label: t.dashboard.patients, icon: UsersIcon },
    { to: '/doctor/consultations', label: t.dashboard.consultations, icon: VideoIcon },
    {
      to: '/doctor/notifications',
      label: t.dashboard.notifications,
      icon: BellIcon,
      badge: unreadNotificationCount > 0 ? unreadNotificationCount : undefined,
    },
    { to: '/doctor/profile', label: t.dashboard.profile, icon: StethoscopeIcon },
  ]

  const adminNav: NavItem[] = [
    { to: '/admin/dashboard', label: t.dashboard.overview, icon: LayoutDashboardIcon },
    { to: '/admin/doctors', label: t.dashboard.doctorManagement, icon: StethoscopeIcon },
    { to: '/admin/patients', label: t.dashboard.patientManagement, icon: UsersIcon },
    { to: '/admin/appointments', label: t.dashboard.appointments, icon: CalendarIcon },
    { to: '/admin/transactions', label: t.dashboard.financialLedger, icon: DollarSignIcon },
    { to: '/admin/reviews', label: t.dashboard.reviewsDisputes, icon: StarIcon },
    { to: '/admin/audit', label: t.dashboard.auditSessions, icon: ShieldCheckIcon },
    { to: '/admin/reports', label: t.dashboard.analyticsReports, icon: ActivityIcon },
  ]

  const activeNav =
    activeRole === 'doctor' ? doctorNav : activeRole === 'admin' ? adminNav : patientNav

  // Display user info
  const userName =
    activeRole === 'doctor'
      ? language === 'bn'
        ? currentDoctor.nameBn
        : currentDoctor.name
      : activeRole === 'admin'
      ? 'System Administrator'
      : language === 'bn'
      ? currentPatient.nameBn
      : currentPatient.name

  const userRoleTitle =
    activeRole === 'doctor'
      ? t.dashboard.roleDoctor
      : activeRole === 'admin'
      ? t.dashboard.roleAdmin
      : t.dashboard.rolePatient

  return (
    <div className="dashboard-root">
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="modal-overlay"
          style={{ zIndex: 35 }}
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${mobileSidebarOpen ? 'open' : ''}`}>
        <div className="dashboard-sidebar-header">
          <Link to="/" className="sidebar-brand">
            <LogoIcon size={32} />
            <div className="brand-text">
              <span className="brand-title">
                Meet<span className="brand-accent">Doc</span>
              </span>
            </div>
          </Link>
          <span
            className={`role-badge-pill ${
              activeRole === 'doctor'
                ? 'role-badge-doctor'
                : activeRole === 'admin'
                ? 'role-badge-admin'
                : 'role-badge-patient'
            }`}
          >
            {userRoleTitle}
          </span>
          {mobileSidebarOpen && (
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <CloseIcon size={20} />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className="dashboard-nav">
          {activeNav.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to.endsWith('/dashboard')}
                className={({ isActive }) =>
                  `dashboard-nav-item ${isActive ? 'active' : ''}`
                }
                onClick={() => setMobileSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </NavLink>
            )
          })}
        </nav>

        {/* Sidebar Footer User Card */}
        <div className="sidebar-footer">
          <div className="user-snippet-card">
            <div className="user-avatar-circle">
              {userName.substring(0, 1).toUpperCase()}
            </div>
            <div className="user-snippet-details">
              <div className="user-snippet-name">{userName}</div>
              <div className="user-snippet-role">{userRoleTitle}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <Link
              to="/"
              className="btn btn-ghost"
              style={{ flex: 1, fontSize: '0.8rem', padding: '6px 8px', justifyContent: 'center' }}
              title="Return to Public Home"
            >
              {t.dashboard.backToHome}
            </Link>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleSignOut}
              style={{ fontSize: '0.8rem', padding: '6px 10px', color: 'var(--color-rose)' }}
              title={t.dashboard.signOut}
            >
              <LogOutIcon size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="dashboard-main-wrapper">
        {/* Top Header */}
        <header className="dashboard-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <MenuIcon size={22} />
            </button>
            <h1 className="header-page-title">
              {activeRole === 'doctor'
                ? language === 'bn' ? 'চিকিৎসক কন্ট্রোল প্যানেল' : 'Doctor Clinical Workspace'
                : activeRole === 'admin'
                ? language === 'bn' ? 'অ্যাডমিন প্ল্যাটফর্ম কনসোল' : 'MeetDoc Admin Console'
                : language === 'bn' ? 'রোগী স্বাস্থ্য পোর্টাল' : 'Patient Health Portal'}
            </h1>
          </div>

          <div className="header-right">
            {/* Quick Demo Role Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--color-text-muted)',
                  fontWeight: 600,
                  display: 'none',
                }}
              >
                {t.dashboard.switchRole}:
              </span>
              <select
                className="demo-role-select"
                value={activeRole}
                onChange={(e) => handleRoleSwitch(e.target.value as Role)}
                aria-label="Switch Demo User Role"
              >
                <option value="patient">👤 {t.dashboard.rolePatient}</option>
                <option value="doctor">🩺 {t.dashboard.roleDoctor}</option>
                <option value="admin">🛡️ {t.dashboard.roleAdmin}</option>
              </select>
            </div>

            {/* Language Switch */}
            <button
              type="button"
              className="icon-btn-header"
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              title={language === 'en' ? 'বাংলায় পরিবর্তন করুন' : 'Switch to English'}
              aria-label="Toggle language"
            >
              <GlobeIcon size={18} />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, marginLeft: '2px' }}>
                {language === 'en' ? 'BN' : 'EN'}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              className="icon-btn-header"
              onClick={toggleTheme}
              title={theme === 'dark' ? t.nav.themeToggleLight : t.nav.themeToggleDark}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </button>

            {/* Notifications Shortcut */}
            <Link
              to={
                activeRole === 'doctor'
                  ? '/doctor/notifications'
                  : activeRole === 'admin'
                  ? '/admin/audit'
                  : '/patient/notifications'
              }
              className="icon-btn-header"
              title={t.dashboard.notifications}
              aria-label="View notifications"
            >
              <BellIcon size={18} />
              {unreadNotificationCount > 0 && <span className="badge-dot"></span>}
            </Link>

            {/* Public Home link */}
            <Link
              to="/"
              className="btn btn-secondary"
              style={{
                fontSize: '0.82rem',
                padding: '6px 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>{t.dashboard.backToHome}</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>
        </header>

        {/* Content body */}
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
