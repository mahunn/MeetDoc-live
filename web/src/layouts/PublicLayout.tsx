import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { AuthNoticeModal } from '../components/AuthNoticeModal'

export const PublicLayout = () => {
  const [authModalState, setAuthModalState] = useState<{
    isOpen: boolean
    actionType: 'login' | 'register' | 'cta'
  }>({
    isOpen: false,
    actionType: 'login',
  })

  const openAuthNotice = (type: 'login' | 'register') => {
    setAuthModalState({
      isOpen: true,
      actionType: type,
    })
  }

  const closeAuthNotice = () => {
    setAuthModalState((prev) => ({ ...prev, isOpen: false }))
  }

  return (
    <div className="meetdoc-app">
      <Navbar onOpenAuthNotice={openAuthNotice} />
      <main className="public-content-outlet">
        <Outlet context={{ openAuthNotice }} />
      </main>
      <Footer />

      <AuthNoticeModal
        isOpen={authModalState.isOpen}
        actionType={authModalState.actionType}
        onClose={closeAuthNotice}
      />
    </div>
  )
}

