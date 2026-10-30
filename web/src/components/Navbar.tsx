import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  LogoIcon,
  MenuIcon,
  CloseIcon,
  ArrowRightIcon,
  SunIcon,
  MoonIcon,
  GlobeIcon,
} from './Icons'
import { useLanguage } from '../context/useLanguage'
import { useTheme } from '../context/useTheme'

interface NavbarProps {
  onOpenAuthNotice?: (type: 'login' | 'register') => void
}

export const Navbar = ({ onOpenAuthNotice }: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { t, language, toggleLanguage } = useLanguage()
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`navbar-wrapper ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container nav-container">
        {/* Brand */}
        <Link to="/" className="nav-brand" aria-label="MeetDoc Home">
          <LogoIcon size={34} />
          <div className="brand-text">
            <span className="brand-title">
              Meet<span className="brand-accent">Doc</span>
            </span>
            <span className="brand-tag">{t.nav.brandTag}</span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {t.nav.home}
          </NavLink>
          <NavLink
            to="/doctors"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {t.nav.findDoctors}
          </NavLink>
          <a href="/#how-it-works" className="nav-link">
            {t.nav.howItWorks}
          </a>
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {t.nav.aboutUs}
          </NavLink>
          <NavLink
            to="/faq"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {t.nav.faq}
          </NavLink>
        </nav>

        {/* Action Controls & Utilities */}
        <div className="nav-actions">
          {/* Language Switcher */}
          <button
            type="button"
            className="btn-util-pill lang-pill"
            onClick={toggleLanguage}
            aria-label={t.nav.langSwitch}
            title={t.nav.langSwitch}
          >
            <GlobeIcon size={16} />
            <span className="lang-text">{language === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>

          {/* Theme Toggle (Light / Dark) */}
          <button
            type="button"
            className="btn-util-pill theme-pill"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.themeToggleLight : t.nav.themeToggleDark}
            title={theme === 'dark' ? t.nav.themeToggleLight : t.nav.themeToggleDark}
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>

          {/* Dedicated Auth Links */}
          <Link
            to="/login"
            className="btn btn-ghost"
            onClick={() => onOpenAuthNotice?.('login')}
          >
            {t.nav.login}
          </Link>
          <Link
            to="/register"
            className="btn btn-primary"
            onClick={() => onOpenAuthNotice?.('register')}
          >
            <span>{t.nav.register}</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>

        {/* Mobile Header Controls */}
        <div className="mobile-header-controls">
          <button
            type="button"
            className="btn-util-pill lang-pill mobile-util"
            onClick={toggleLanguage}
            aria-label={t.nav.langSwitch}
          >
            <span className="lang-text">{language === 'en' ? 'বাংলা' : 'EN'}</span>
          </button>

          <button
            type="button"
            className="btn-util-pill theme-pill mobile-util"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.themeToggleLight : t.nav.themeToggleDark}
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>

          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.nav.mobileMenuClose : t.nav.mobileMenuOpen}
          >
            {mobileMenuOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true">
          <nav className="mobile-nav-links">
            <Link
              to="/"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.home}
            </Link>
            <Link
              to="/doctors"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.findDoctors}
            </Link>
            <a
              href="/#how-it-works"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.howItWorks}
            </a>
            <Link
              to="/about"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.aboutUs}
            </Link>
            <Link
              to="/faq"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.faq}
            </Link>
          </nav>

          <div className="mobile-actions">
            <Link
              to="/login"
              className="btn btn-outline w-full"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.login}
            </Link>
            <Link
              to="/register"
              className="btn btn-primary w-full"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.registerAccount}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
