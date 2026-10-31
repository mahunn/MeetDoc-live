import { useState, useMemo } from 'react'
import {
  BellIcon,
  CheckCircleIcon,
  FilterIcon,
} from '../../components/Icons'
import { useLanguage } from '../../context/useLanguage'
import { useApp } from '../../context/AppContext'

export const DoctorNotifications = () => {
  const { language } = useLanguage()
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useApp()

  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  const doctorNotifs = useMemo(() => {
    return notifications.filter((n) => n.recipientRole === 'doctor')
  }, [notifications])

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return doctorNotifs
    return doctorNotifs.filter((n) => n.category === categoryFilter)
  }, [doctorNotifs, categoryFilter])

  const unreadCount = doctorNotifs.filter((n) => !n.read).length

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, color: 'var(--color-text-title)' }}>
            {language === 'bn' ? 'চিকিৎসক নোটিফিকেশন ও অ্যালার্ট' : 'Physician Notifications & Alerts'}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {language === 'bn'
              ? `আপনার ${unreadCount}টি অপঠিত ক্লিনিক্যাল অনুস্মারক রয়েছে।`
              : `You have ${unreadCount} unread booking reminders, patient alerts, and 24h schedule prompts.`}
          </span>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={markAllNotificationsAsRead}
            style={{ fontSize: '0.82rem', gap: '6px' }}
          >
            <CheckCircleIcon size={16} />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Filter pills */}
      <div className="dashboard-card" style={{ padding: '0.75rem 1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', alignItems: 'center' }}>
          <FilterIcon size={16} className="text-teal" />
          <button
            type="button"
            className={`filter-btn-pill ${categoryFilter === 'all' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('all')}
          >
            All ({doctorNotifs.length})
          </button>
          <button
            type="button"
            className={`filter-btn-pill ${categoryFilter === 'appointment' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('appointment')}
          >
            New Bookings
          </button>
          <button
            type="button"
            className={`filter-btn-pill ${categoryFilter === 'reminder' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('reminder')}
          >
            Reminders (24h / 1h)
          </button>
          <button
            type="button"
            className={`filter-btn-pill ${categoryFilter === 'reschedule' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('reschedule')}
          >
            Schedule Changes
          </button>
        </div>
      </div>

      {/* Notifications list */}
      <div className="dashboard-card" style={{ padding: '1rem' }}>
        {filtered.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filtered.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  backgroundColor: item.read ? 'var(--color-bg-card-alt)' : 'var(--color-primary-light)',
                  border: item.read ? '1px solid var(--color-border)' : '1px solid var(--color-primary-border)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1 }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: item.read ? 'var(--color-bg-card)' : 'var(--color-secondary)',
                      color: item.read ? 'var(--color-text-muted)' : '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px',
                    }}
                  >
                    <BellIcon size={18} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--color-text-title)' }}>
                        {language === 'bn' ? item.titleBn : item.title}
                      </strong>
                      {!item.read && (
                        <span
                          style={{
                            fontSize: '0.68rem',
                            padding: '1px 6px',
                            borderRadius: '9999px',
                            backgroundColor: 'var(--color-rose)',
                            color: '#fff',
                            fontWeight: 700,
                          }}
                        >
                          NEW
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-body)', margin: '4px 0 6px', lineHeight: 1.5 }}>
                      {language === 'bn' ? item.messageBn : item.message}
                    </p>

                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {item.timestamp} • Category: {item.category}
                    </div>
                  </div>
                </div>

                {!item.read && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => markNotificationAsRead(item.id)}
                    style={{ fontSize: '0.75rem', padding: '4px 8px', whiteSpace: 'nowrap' }}
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-box">
            <BellIcon size={40} className="empty-state-icon" />
            <p>No physician notifications in this view.</p>
          </div>
        )}
      </div>
    </div>
  )
}
