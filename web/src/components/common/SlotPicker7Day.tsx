import { useState, useMemo } from 'react'
import { CalendarIcon, CheckCircleIcon } from '../Icons'
import { useLanguage } from '../../context/useLanguage'
import { useApp } from '../../context/AppContext'
import { generateSlotsForIntervals, formatTime12Hour } from '../../utils/scheduleUtils'

interface SlotPicker7DayProps {
  doctorId: string
  selectedDate?: string
  selectedTime?: string
  onSelectSlot: (date: string, time: string) => void
}

export const SlotPicker7Day: React.FC<SlotPicker7DayProps> = ({
  doctorId,
  selectedDate: propSelectedDate,
  selectedTime: propSelectedTime,
  onSelectSlot,
}) => {
  const { language } = useLanguage()
  const { appointments, schedule, blackoutDates } = useApp()

  // Generate 7 days starting TOMORROW (per requirement: tomorrow through 7 days ahead)
  const availableDates = useMemo(() => {
    const dates = []
    for (let i = 1; i <= 7; i++) {
      const d = new Date()
      d.setDate(d.getDate() + i)
      const iso = d.toISOString().split('T')[0]
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })
      const dayNameFull = d.toLocaleDateString('en-US', { weekday: 'long' })
      const dayNumber = d.getDate()
      const monthName = d.toLocaleDateString('en-US', { month: 'short' })
      dates.push({
        iso,
        dayName,
        dayNameFull,
        dayNumber,
        monthName,
        dateObj: d,
      })
    }
    return dates
  }, [])

  const [activeDate, setActiveDate] = useState<string>(
    propSelectedDate || availableDates[0]?.iso || ''
  )
  const [activeTime, setActiveTime] = useState<string>(propSelectedTime || '')

  // Check if activeDate is a blackout date for this doctor
  const isBlackout = blackoutDates.some(
    (b) => b.doctorId === doctorId && b.date === activeDate
  )

  // Check recurring schedule for day of week
  const selectedDateObj = availableDates.find((d) => d.iso === activeDate)?.dateObj
  const dayOfWeekName = selectedDateObj?.toLocaleDateString('en-US', {
    weekday: 'long',
  })
  const scheduleDay = schedule.find((s) => s.day === dayOfWeekName)
  const isWorkingDay = Boolean(
    scheduleDay?.isAvailable &&
      ((scheduleDay.intervals && scheduleDay.intervals.length > 0) ||
        (scheduleDay.startTime && scheduleDay.endTime))
  )

  // Strictly generate 30-min slots from doctor's availability intervals
  const daySlots = useMemo(() => {
    if (!isWorkingDay || isBlackout || !scheduleDay) return []
    const intervals =
      scheduleDay.intervals && scheduleDay.intervals.length > 0
        ? scheduleDay.intervals
        : scheduleDay.startTime && scheduleDay.endTime
        ? [{ startTime: scheduleDay.startTime, endTime: scheduleDay.endTime }]
        : []
    return generateSlotsForIntervals(intervals)
  }, [scheduleDay, isWorkingDay, isBlackout])

  // Get all booked slots for this doctor on activeDate
  const bookedSlots = useMemo(() => {
    return appointments
      .filter(
        (a) =>
          a.doctorId === doctorId &&
          a.date === activeDate &&
          a.status !== 'CANCELLED'
      )
      .map((a) => a.time)
  }, [appointments, doctorId, activeDate])

  const handleSlotClick = (time: string, isAvailable: boolean) => {
    if (!isAvailable) return
    setActiveTime(time)
    onSelectSlot(activeDate, time)
  }

  // Formatting helper for 12h AM/PM
  const formatSlotTime = (slot: string) => formatTime12Hour(slot)

  return (
    <div className="slot-picker-container" style={{ marginTop: '1rem' }}>
      {/* 7-Day Date Selector Header */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text-title)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarIcon size={18} className="text-teal" />
            <span>{language === 'bn' ? 'সাক্ষাতকারের তারিখ নির্বাচন করুন (পরবর্তী ৭ দিন):' : 'Select Consultation Date (Next 7 Days):'}</span>
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            {language === 'bn' ? 'আজকের দিনে সরাসরি বুকিং প্রযোজ্য নয়' : 'Same-day direct booking restricted'}
          </span>
        </div>

        {/* Date pills */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '4px',
          }}
        >
          {availableDates.map((d) => {
            const isSelected = d.iso === activeDate
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => {
                  setActiveDate(d.iso)
                  setActiveTime('')
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '10px 4px',
                  borderRadius: '10px',
                  border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                  backgroundColor: isSelected ? 'var(--color-primary-light)' : 'var(--color-bg-card)',
                  color: isSelected ? 'var(--color-primary)' : 'var(--color-text-title)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: isSelected ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                  {d.dayName}
                </span>
                <span style={{ fontSize: '1.15rem', fontWeight: 700, margin: '2px 0' }}>
                  {d.dayNumber}
                </span>
                <span style={{ fontSize: '0.72rem', color: isSelected ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
                  {d.monthName}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          gap: '16px',
          fontSize: '0.78rem',
          margin: '1rem 0',
          padding: '8px 12px',
          backgroundColor: 'var(--color-bg-card-alt)',
          borderRadius: '8px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)' }} />
          <span>{language === 'bn' ? 'উপলব্ধ (Available)' : 'Available'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--color-primary)', border: '1px solid var(--color-primary)' }} />
          <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{language === 'bn' ? 'নির্বাচিত (Selected)' : 'Selected'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#fee2e2', border: '1px solid #fca5a5' }} />
          <span style={{ color: '#991b1b' }}>{language === 'bn' ? 'বুকড (Booked)' : 'Booked'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--color-bg-card-alt)', border: '1px dashed var(--color-border)' }} />
          <span style={{ color: 'var(--color-text-muted)' }}>{language === 'bn' ? 'অনুপলব্ধ (Unavailable)' : 'Unavailable'}</span>
        </div>
      </div>

      {/* Slot Availability Grid */}
      {isBlackout ? (
        <div
          style={{
            padding: '2rem',
            textAlign: 'center',
            backgroundColor: '#fff7ed',
            border: '1px solid #ffedd5',
            borderRadius: '10px',
            color: '#c2410c',
          }}
        >
          <strong>{language === 'bn' ? 'ডাক্তার এই তারিখে ছুটিতে রয়েছেন' : 'Doctor is on scheduled leave on this date'}</strong>
          <p style={{ fontSize: '0.85rem', marginTop: '4px' }}>
            {blackoutDates.find((b) => b.doctorId === doctorId && b.date === activeDate)?.reason || 'Annual leave or clinical conference.'}
          </p>
        </div>
      ) : !isWorkingDay || daySlots.length === 0 ? (
        <div
          style={{
            padding: '2rem',
            textAlign: 'center',
            backgroundColor: 'var(--color-bg-card-alt)',
            borderRadius: '10px',
            color: 'var(--color-text-muted)',
          }}
        >
          <strong>{language === 'bn' ? 'এই বারে ডাক্তারের কোনো পরামর্শ শিডিউল নেই' : `No consultation hours available on ${dayOfWeekName}s.`}</strong>
          <p style={{ fontSize: '0.85rem', marginTop: '4px' }}>
            {language === 'bn' ? 'অনুগ্রহ করে উপরের অন্য কোনো কর্মদিবস বেছে নিন।' : 'Please select another weekday from the top bar.'}
          </p>
        </div>
      ) : (
        <div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
              gap: '8px',
              maxHeight: '280px',
              overflowY: 'auto',
              padding: '4px',
            }}
          >
            {daySlots.map((slot) => {
              const isBooked = bookedSlots.includes(slot)
              const isSelected = activeTime === slot
              const isAvailable = !isBooked

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => handleSlotClick(slot, isAvailable)}
                  style={{
                    padding: '8px 6px',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: isSelected ? 700 : 500,
                    border: isSelected
                      ? '2px solid var(--color-primary)'
                      : isBooked
                      ? '1px solid #fecaca'
                      : '1px solid var(--color-border)',
                    backgroundColor: isSelected
                      ? 'var(--color-primary)'
                      : isBooked
                      ? '#fee2e2'
                      : 'var(--color-bg-card)',
                    color: isSelected
                      ? '#ffffff'
                      : isBooked
                      ? '#991b1b'
                      : 'var(--color-text-body)',
                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                    opacity: isBooked ? 0.65 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{formatSlotTime(slot)}</span>
                  <span style={{ fontSize: '0.68rem', textTransform: 'uppercase' }}>
                    {isSelected ? '✓ Selected' : isBooked ? 'Booked' : 'Available'}
                  </span>
                </button>
              )
            })}
          </div>

          {activeTime && (
            <div
              style={{
                marginTop: '1rem',
                padding: '10px 14px',
                backgroundColor: 'var(--color-sky-light)',
                border: '1px solid var(--color-primary-border)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircleIcon size={18} className="text-teal" />
                <span style={{ fontSize: '0.88rem', color: 'var(--color-text-title)' }}>
                  {language === 'bn' ? 'নির্বাচিত স্লট:' : 'Selected slot:'}{' '}
                  <strong>{activeDate}</strong> at <strong>{formatSlotTime(activeTime)}</strong>
                </span>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                {language === 'bn' ? 'নিশ্চিত করতে নিচে ক্লিক করুন' : 'Click Confirm below'}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
