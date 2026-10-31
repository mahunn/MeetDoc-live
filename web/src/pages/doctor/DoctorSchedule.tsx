import { useState, useMemo } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  TrashIcon,
  CloseIcon,
  CheckCircleIcon,
  EditIcon,
} from '../../components/Icons'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useLanguage } from '../../context/useLanguage'
import { useApp } from '../../context/AppContext'
import type { Appointment, DoctorScheduleDay } from '../../types/models'

export const DoctorSchedule = () => {
  const { language } = useLanguage()
  const {
    currentDoctor,
    appointments,
    schedule,
    updateSchedule,
    blackoutDates,
    addBlackoutDate,
    removeBlackoutDate,
  } = useApp()

  // Calendar View mode
  const [calendarView, setCalendarView] = useState<'week' | 'day' | 'agenda'>('week')
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)

  // Availability editor state
  const [editingDay, setEditingDay] = useState<DoctorScheduleDay | null>(null)
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null)

  // Blackout date form
  const [newBlackoutDate, setNewBlackoutDate] = useState('')
  const [newBlackoutReason, setNewBlackoutReason] = useState('')

  // Compute 7 days of the active week
  const weekDays = useMemo(() => {
    const days = []
    const base = new Date()
    // adjust to Monday of current week + offset
    const currentDay = base.getDay() // 0 = Sun
    const distanceToMonday = (currentDay + 6) % 7
    base.setDate(base.getDate() - distanceToMonday + weekOffset * 7)

    for (let i = 0; i < 7; i++) {
      const d = new Date(base)
      d.setDate(base.getDate() + i)
      const iso = d.toISOString().split('T')[0]
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })
      const dayNameFull = d.toLocaleDateString('en-US', { weekday: 'long' })
      const dayNumber = d.getDate()
      const isToday = iso === new Date().toISOString().split('T')[0]
      days.push({ iso, dayName, dayNameFull, dayNumber, dateObj: d, isToday })
    }
    return days
  }, [weekOffset])

  // Doctor's appointments
  const doctorApts = appointments.filter((a) => a.doctorId === currentDoctor.id)

  // Active appointments for visible days
  const appointmentsForWeek = useMemo(() => {
    const isoList = weekDays.map((w) => w.iso)
    return doctorApts.filter((a) => isoList.includes(a.date))
  }, [doctorApts, weekDays])

  // Toggle Day Available in schedule
  const handleToggleDayAvailable = (dayName: string) => {
    const updated = schedule.map((s) =>
      s.day === dayName ? { ...s, isAvailable: !s.isAvailable } : s
    )
    updateSchedule(updated)
    setSaveSuccessNotice(`Updated availability for ${dayName}.`)
    setTimeout(() => setSaveSuccessNotice(null), 2500)
  }

  // Save Day Hours
  const handleSaveDayHours = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingDay) return
    const updated = schedule.map((s) => (s.day === editingDay.day ? editingDay : s))
    updateSchedule(updated)
    setEditingDay(null)
    setSaveSuccessNotice(`Saved working hours for ${editingDay.day}.`)
    setTimeout(() => setSaveSuccessNotice(null), 2500)
  }

  // Add Blackout Leave
  const handleAddBlackout = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBlackoutDate || !newBlackoutReason) return
    addBlackoutDate(newBlackoutDate, newBlackoutReason)
    setNewBlackoutDate('')
    setNewBlackoutReason('')
    setSaveSuccessNotice('Blackout leave date added successfully.')
    setTimeout(() => setSaveSuccessNotice(null), 2500)
  }

  // Hours rows for calendar grid
  const timeHours = [
    '08:00',
    '09:00',
    '10:00',
    '11:00',
    '12:00',
    '13:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
    '18:00',
    '19:00',
    '20:00',
    '21:00',
  ]

  return (
    <div>
      {/* Header */}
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
            {language === 'bn' ? 'সাপ্তাহিক ক্যালেন্ডার ও প্রাপ্যতা শিডিউল' : 'Calendar & Schedule Management'}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {language === 'bn'
              ? 'সাপ্তাহিক রুটিন কর্মঘণ্টা নির্ধারণ, ছুটির দিন এবং রোগী সাক্ষাতকার পর্যবেক্ষণ করুন।'
              : 'Configure recurring weekly working hours, blackout dates, and visualize patient bookings.'}
          </span>
        </div>

        {/* View Switchers */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`filter-btn-pill ${calendarView === 'week' ? 'active' : ''}`}
            onClick={() => setCalendarView('week')}
          >
            Week View
          </button>
          <button
            type="button"
            className={`filter-btn-pill ${calendarView === 'day' ? 'active' : ''}`}
            onClick={() => setCalendarView('day')}
          >
            Day View
          </button>
          <button
            type="button"
            className={`filter-btn-pill ${calendarView === 'agenda' ? 'active' : ''}`}
            onClick={() => setCalendarView('agenda')}
          >
            Agenda / List
          </button>
        </div>
      </div>

      {saveSuccessNotice && (
        <div
          style={{
            padding: '10px 14px',
            backgroundColor: '#dcfce7',
            border: '1px solid #86efac',
            borderRadius: '10px',
            marginBottom: '1.25rem',
            color: '#166534',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircleIcon size={18} />
          <span>{saveSuccessNotice}</span>
        </div>
      )}

      {/* 1. INTERACTIVE CALENDAR SECTION */}
      <div className="dashboard-card" style={{ marginBottom: '2rem' }}>
        {/* Navigation Toolbar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.25rem',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="icon-btn-header"
              onClick={() => setWeekOffset(weekOffset - 1)}
              title="Previous Week"
            >
              <ChevronLeftIcon size={18} />
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setWeekOffset(0)}
              style={{ fontSize: '0.82rem', padding: '6px 12px' }}
            >
              Today
            </button>
            <button
              type="button"
              className="icon-btn-header"
              onClick={() => setWeekOffset(weekOffset + 1)}
              title="Next Week"
            >
              <ChevronRightIcon size={18} />
            </button>

            <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text-title)', marginLeft: '6px' }}>
              {weekDays[0].dayName} {weekDays[0].dayNumber} — {weekDays[6].dayName} {weekDays[6].dayNumber} ({weekDays[0].dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })})
            </span>
          </div>

          <div style={{ display: 'flex', gap: '12px', fontSize: '0.78rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', backgroundColor: 'var(--color-primary)', borderRadius: '2px' }} />
              Upcoming
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', backgroundColor: '#10b981', borderRadius: '2px' }} />
              Completed
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', backgroundColor: '#f59e0b', borderRadius: '2px' }} />
              Rescheduled
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', backgroundColor: '#ef4444', borderRadius: '2px' }} />
              Cancelled
            </span>
          </div>
        </div>

        {/* VIEW 1: WEEK VIEW GRID */}
        {calendarView === 'week' && (
          <div style={{ overflowX: 'auto' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '70px repeat(7, 1fr)',
                minWidth: '780px',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
              }}
            >
              {/* Header row: days */}
              <div style={{ padding: '10px', backgroundColor: 'var(--color-bg-card-alt)', borderBottom: '1px solid var(--color-border)', fontWeight: 600, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                Time
              </div>
              {weekDays.map((d) => (
                <div
                  key={d.iso}
                  style={{
                    padding: '8px',
                    backgroundColor: d.isToday ? 'var(--color-sky-light)' : 'var(--color-bg-card-alt)',
                    borderBottom: '1px solid var(--color-border)',
                    borderLeft: '1px solid var(--color-border)',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: d.isToday ? 'var(--color-primary)' : 'var(--color-text-muted)', fontWeight: 600 }}>
                    {d.dayName}
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: d.isToday ? 'var(--color-primary)' : 'var(--color-text-title)' }}>
                    {d.dayNumber} {d.isToday && '•'}
                  </div>
                </div>
              ))}

              {/* Time rows */}
              {timeHours.map((hour) => (
                <div key={hour} style={{ display: 'contents' }}>
                  <div
                    style={{
                      padding: '8px 4px',
                      borderBottom: '1px solid var(--color-border)',
                      fontSize: '0.75rem',
                      color: 'var(--color-text-muted)',
                      textAlign: 'center',
                    }}
                  >
                    {hour}
                  </div>

                  {weekDays.map((d) => {
                    const aptsInSlot = appointmentsForWeek.filter((a) => {
                      if (a.date !== d.iso) return false
                      const aptH = a.time.split(':')[0] + ':00'
                      return aptH === hour
                    })

                    // Check blackout
                    const isBlackoutDay = blackoutDates.some((b) => b.doctorId === currentDoctor.id && b.date === d.iso)

                    return (
                      <div
                        key={`${d.iso}-${hour}`}
                        style={{
                          minHeight: '48px',
                          borderBottom: '1px solid var(--color-border)',
                          borderLeft: '1px solid var(--color-border)',
                          backgroundColor: isBlackoutDay ? '#f8fafc' : 'var(--color-bg-card)',
                          padding: '2px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        {aptsInSlot.map((apt) => {
                          const bg =
                            apt.status === 'COMPLETED'
                              ? '#dcfce7'
                              : apt.status === 'CANCELLED'
                              ? '#fee2e2'
                              : apt.status === 'RESCHEDULED'
                              ? '#fef3c7'
                              : 'var(--color-sky-light)'
                          const borderC =
                            apt.status === 'COMPLETED'
                              ? '#16a34a'
                              : apt.status === 'CANCELLED'
                              ? '#ef4444'
                              : apt.status === 'RESCHEDULED'
                              ? '#d97706'
                              : 'var(--color-primary)'

                          return (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => setSelectedAppointment(apt)}
                              style={{
                                backgroundColor: bg,
                                borderLeft: `3px solid ${borderC}`,
                                border: `1px solid ${borderC}`,
                                borderRadius: '4px',
                                padding: '3px 5px',
                                fontSize: '0.72rem',
                                textAlign: 'left',
                                cursor: 'pointer',
                                color: 'var(--color-text-title)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                              title={`${apt.time}: ${apt.patientName} (${apt.status})`}
                            >
                              <strong>{apt.time}</strong> {apt.patientName}
                            </button>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 2 & 3: DAY VIEW & AGENDA VIEW */}
        {(calendarView === 'day' || calendarView === 'agenda') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {appointmentsForWeek.length > 0 ? (
              appointmentsForWeek.map((apt) => (
                <div
                  key={apt.id}
                  onClick={() => setSelectedAppointment(apt)}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--color-bg-card-alt)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ textAlign: 'center', minWidth: '70px' }}>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--color-primary)' }}>{apt.time}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{apt.date}</div>
                    </div>
                    <div>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--color-text-title)' }}>
                        {apt.patientName} ({apt.id})
                      </strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {apt.reasonForVisit} • ৳{apt.consultationFee} (Share: ৳{apt.doctorShare})
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))
            ) : (
              <div className="empty-state-box" style={{ padding: '2rem' }}>
                <p>No appointments scheduled for this selected period.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. WEEKLY RECURRING AVAILABILITY EDITOR TABLE */}
      <div className="dashboard-card" style={{ marginBottom: '2rem' }}>
        <div className="dashboard-card-header">
          <div>
            <h3 className="dashboard-card-title">
              {language === 'bn' ? 'সাপ্তাহিক নিয়মিত কর্মঘণ্টা টেবিল' : 'Weekly Recurring Availability Matrix'}
            </h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              Configure open slots from 07:00 AM to 10:00 PM (30 min duration). Changes update patient booking slots in real time.
            </span>
          </div>
        </div>

        <div className="responsive-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Available</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Slot Duration</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((dayItem) => (
                <tr key={dayItem.day}>
                  <td><strong>{dayItem.day}</strong></td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleToggleDayAvailable(dayItem.day)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer',
                        backgroundColor: dayItem.isAvailable ? '#dcfce7' : '#fee2e2',
                        color: dayItem.isAvailable ? '#166534' : '#991b1b',
                      }}
                    >
                      {dayItem.isAvailable ? '✓ Yes (Active)' : '✗ No (Off)'}
                    </button>
                  </td>
                  <td>{dayItem.isAvailable ? dayItem.startTime : '—'}</td>
                  <td>{dayItem.isAvailable ? dayItem.endTime : '—'}</td>
                  <td>{dayItem.slotDurationMinutes} min</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setEditingDay(dayItem)}
                      style={{ padding: '4px 8px', fontSize: '0.78rem' }}
                    >
                      <EditIcon size={14} />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. DATE-SPECIFIC BLACKOUT / LEAVE MANAGER */}
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <div>
            <h3 className="dashboard-card-title">
              {language === 'bn' ? 'তারিখভিত্তিক ছুটি ও ব্ল্যাকআউট ব্যবস্থাপনা' : 'Blackout Dates & Leave Manager'}
            </h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              Block out specific calendar days for conferences, travel, or personal leaves.
            </span>
          </div>
        </div>

        {/* Add Leave Form */}
        <form onSubmit={handleAddBlackout} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <input
            type="date"
            required
            className="form-input"
            value={newBlackoutDate}
            onChange={(e) => setNewBlackoutDate(e.target.value)}
            style={{ width: '180px' }}
          />
          <input
            type="text"
            required
            className="form-input"
            placeholder="Reason (e.g. National Medical Conference, Vacation)..."
            value={newBlackoutReason}
            onChange={(e) => setNewBlackoutReason(e.target.value)}
            style={{ flex: 1, minWidth: '220px' }}
          />
          <button type="submit" className="btn btn-primary" style={{ gap: '6px' }}>
            <PlusIcon size={16} />
            <span>Block Date</span>
          </button>
        </form>

        {/* Blocked Dates Table */}
        <div className="responsive-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Blocked Date</th>
                <th>Reason / Purpose</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {blackoutDates.filter((b) => b.doctorId === currentDoctor.id).map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.date}</strong></td>
                  <td>{b.reason}</td>
                  <td><span className="badge-status badge-cancelled">Blocked</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => removeBlackoutDate(b.id)}
                      style={{ color: 'var(--color-rose)', padding: '4px 8px' }}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Edit Working Hours for Day */}
      {editingDay && (
        <div className="modal-overlay" onClick={() => setEditingDay(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Configure Hours for {editingDay.day}</h3>
              <button type="button" className="btn btn-ghost" onClick={() => setEditingDay(null)}>
                <CloseIcon size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveDayHours}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={editingDay.isAvailable}
                      onChange={(e) => setEditingDay({ ...editingDay, isAvailable: e.target.checked })}
                    />
                    <span>Working on this day</span>
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="form-label">Shift Start Time:</label>
                    <input
                      type="time"
                      className="form-input"
                      value={editingDay.startTime}
                      onChange={(e) => setEditingDay({ ...editingDay, startTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Shift End Time:</label>
                    <input
                      type="time"
                      className="form-input"
                      value={editingDay.endTime}
                      onChange={(e) => setEditingDay({ ...editingDay, endTime: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Slot Duration:</label>
                  <select
                    className="form-input"
                    value={editingDay.slotDurationMinutes}
                    onChange={(e) =>
                      setEditingDay({
                        ...editingDay,
                        slotDurationMinutes: parseInt(e.target.value, 10),
                      })
                    }
                  >
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes (Standard)</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingDay(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Day Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Appointment Detail Drawer */}
      {selectedAppointment && (
        <div className="modal-overlay" onClick={() => setSelectedAppointment(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Appointment — {selectedAppointment.id}</h3>
              <button type="button" className="btn btn-ghost" onClick={() => setSelectedAppointment(null)}>
                <CloseIcon size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{selectedAppointment.patientName}</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    Phone: {selectedAppointment.patientPhone}
                  </span>
                </div>
                <StatusBadge status={selectedAppointment.status} />
              </div>

              <div style={{ backgroundColor: 'var(--color-bg-card-alt)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem' }}>
                <div>Date & Time: <strong>{selectedAppointment.date} at {selectedAppointment.time}</strong></div>
                <div>Consultation Fee: <strong>৳{selectedAppointment.consultationFee}</strong> (Your share: <strong>৳{selectedAppointment.doctorShare}</strong>)</div>
                <div>Reason: {selectedAppointment.reasonForVisit}</div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedAppointment(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
