import { useEffect } from 'react'
import { CloseIcon, InfoIcon, ShieldCheckIcon } from './Icons'
import { useLanguage } from '../context/useLanguage'

interface AuthNoticeModalProps {
  isOpen: boolean
  onClose: () => void
  actionType: 'login' | 'register' | 'cta'
}

export const AuthNoticeModal = ({ isOpen, onClose, actionType }: AuthNoticeModalProps) => {
  const { t } = useLanguage()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const getMessage = () => {
    if (actionType === 'login') return t.authNotice.loginMessage
    if (actionType === 'register') return t.authNotice.registerMessage
    return t.authNotice.ctaMessage
  }

  return (
    <div
      className="auth-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="auth-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="auth-modal-close"
          onClick={onClose}
          aria-label={t.authNotice.closeBtn}
        >
          <CloseIcon size={20} />
        </button>

        <div className="auth-modal-icon-wrap">
          <ShieldCheckIcon size={28} className="text-teal" />
        </div>

        <h3 id="auth-modal-title" className="auth-modal-title">
          {t.authNotice.title}
        </h3>

        <p className="auth-modal-desc">
          {getMessage()}
        </p>

        <div className="auth-modal-roadmap">
          <InfoIcon size={16} />
          <span>{t.authNotice.scheduledFor}</span>
        </div>

        <div className="auth-modal-actions">
          <button
            type="button"
            className="btn btn-primary w-full"
            onClick={onClose}
          >
            {t.authNotice.closeBtn}
          </button>
        </div>
      </div>
    </div>
  )
}
