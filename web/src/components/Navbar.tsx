import { useState, useEffect } from 'react'
import { LogoIcon, MenuIcon, CloseIcon, ArrowRightIcon } from './Icons'

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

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
        <a href="#" className="nav-brand" aria-label="MeetDoc Home">
          <LogoIcon size={34} />
          <div className="brand-text">
            <span className="brand-title">
              Meet<span className="brand-accent">Doc</span>
            </span>
            <span className="brand-tag">Telehealth</span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#home" className="nav-link active">Home</a>
          <a href="#find-doctors" className="nav-link">Find Doctors</a>
          <a href="#how-it-works" className="nav-link">How It Works</a>
          <a href="#specialties" className="nav-link">Specialties</a>
          <a href="#benefits" className="nav-link">Key Benefits</a>
          <a href="#faq" className="nav-link">FAQ</a>
        </nav>

        {/* Auth / Action CTA */}
        <div className="nav-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => alert('Authentication will be connected to Supabase in the next phase.')}
          >
            Login
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => alert('Patient and Doctor registration will be enabled in the upcoming milestone.')}
          >
            <span>Register</span>
            <ArrowRightIcon size={16} />
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true">
          <nav className="mobile-nav-links">
            <a
              href="#home"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </a>
            <a
              href="#find-doctors"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Find Doctors
            </a>
            <a
              href="#how-it-works"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              How It Works
            </a>
            <a
              href="#specialties"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Specialties
            </a>
            <a
              href="#benefits"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Key Benefits
            </a>
            <a
              href="#faq"
              className="mobile-nav-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              FAQ
            </a>
          </nav>
          <div className="mobile-actions">
            <button
              type="button"
              className="btn btn-outline w-full"
              onClick={() => {
                setMobileMenuOpen(false)
                alert('Authentication will be connected to Supabase in the next phase.')
              }}
            >
              Login
            </button>
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => {
                setMobileMenuOpen(false)
                alert('Patient and Doctor registration will be enabled in the upcoming milestone.')
              }}
            >
              Register Account
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
