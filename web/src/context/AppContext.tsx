import React, { createContext, useContext, useState, useEffect } from 'react'
import type {
  Role,
  PatientProfile,
  Appointment,
  DoctorScheduleDay,
  BlackoutDate,
  Transaction,
  NotificationItem,
  ReviewItem,
  DisputeItem,
  AuditSession,
  MedicalRecordItem,
} from '../types/models'
import type { Doctor } from '../types/doctor'
import { MOCK_DOCTORS } from '../data/mockDoctors'
import {
  INITIAL_PATIENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_SCHEDULE,
  INITIAL_BLACKOUT_DATES,
  INITIAL_TRANSACTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
  INITIAL_DISPUTES,
  INITIAL_AUDIT_SESSIONS,
  INITIAL_MEDICAL_RECORDS,
} from '../data/mockInitialData'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

interface AppContextType {
  // Role & active identity
  currentRole: Role
  setCurrentRole: (role: Role) => void
  currentPatient: PatientProfile
  currentDoctor: Doctor
  selectDoctor: (id: string) => void

  // Data collections
  doctors: Doctor[]
  patients: PatientProfile[]
  appointments: Appointment[]
  schedule: DoctorScheduleDay[]
  blackoutDates: BlackoutDate[]
  transactions: Transaction[]
  notifications: NotificationItem[]
  reviews: ReviewItem[]
  disputes: DisputeItem[]
  auditSessions: AuditSession[]
  medicalRecords: MedicalRecordItem[]

  // Patient Actions
  bookAppointment: (params: {
    doctorId: string
    date: string
    time: string
    reason: string
    symptoms?: string[]
    paymentMethod: 'bKash' | 'Nagad' | 'Visa/Mastercard'
  }) => { success: boolean; appointmentId?: string; error?: string }

  rescheduleAppointment: (
    appointmentId: string,
    newDate: string,
    newTime: string
  ) => { success: boolean; error?: string }

  cancelAppointment: (
    appointmentId: string,
    reason: string
  ) => { success: boolean; refundType?: 'full' | 'partial' | 'forfeited'; error?: string }

  // Doctor Actions
  updateSchedule: (newSchedule: DoctorScheduleDay[]) => void
  addBlackoutDate: (date: string, reason: string, reasonBn?: string) => void
  removeBlackoutDate: (id: string) => void
  doctorDelayAppointments: (
    appointmentIds: string[],
    delayMinutes: number,
    reason: string
  ) => { success: boolean; delayedCount: number; conflictCount: number; message: string }
  saveClinicalNotes: (
    appointmentId: string,
    notes: string,
    prescription?: Appointment['prescription']
  ) => void
  completeConsultation: (appointmentId: string) => void
  updateDoctorProfile: (doctorId: string, updates: Partial<Doctor>) => void

  // Admin Actions
  addDoctor: (doctor: Omit<Doctor, 'id'>) => void
  updateDoctor: (doctorId: string, updates: Partial<Doctor>) => void
  toggleDoctorStatus: (doctorId: string) => void
  toggleDoctorVerification: (doctorId: string) => void
  updatePatientStatus: (patientId: string, status: 'active' | 'suspended') => void
  updatePatientProfile: (patientId: string, updates: Partial<PatientProfile>) => void
  moderateReview: (reviewId: string, status: 'visible' | 'hidden' | 'under_review') => void
  resolveDispute: (disputeId: string, notes: string, grantRefund: boolean) => void
  processRefund: (transactionId: string, refundReason: string) => void

  // Common Actions
  markNotificationAsRead: (id: string) => void
  markAllNotificationsAsRead: () => void
  unreadNotificationCount: number
  resetAllData: () => void
}

const STORAGE_KEYS = {
  ROLE: 'meetdoc_role',
  DOCTORS: 'meetdoc_doctors_v2',
  PATIENTS: 'meetdoc_patients_v2',
  APPOINTMENTS: 'meetdoc_appointments_v2',
  SCHEDULE: 'meetdoc_schedule_v2',
  BLACKOUT: 'meetdoc_blackout_v2',
  TRANSACTIONS: 'meetdoc_transactions_v2',
  NOTIFICATIONS: 'meetdoc_notifications_v2',
  REVIEWS: 'meetdoc_reviews_v2',
  DISPUTES: 'meetdoc_disputes_v2',
  AUDIT: 'meetdoc_audit_v2',
  RECORDS: 'meetdoc_records_v2',
  CURRENT_DOC: 'meetdoc_curr_doc',
  CURRENT_PAT: 'meetdoc_curr_pat',
}

const loadStorage = <T,>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : fallback
  } catch {
    return fallback
  }
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Active role
  const [currentRole, setCurrentRoleState] = useState<Role>(() =>
    (localStorage.getItem(STORAGE_KEYS.ROLE) as Role) || 'patient'
  )

  // Primary entities
  const [doctors, setDoctors] = useState<Doctor[]>(() =>
    loadStorage(STORAGE_KEYS.DOCTORS, MOCK_DOCTORS)
  )
  const [patients, setPatients] = useState<PatientProfile[]>(() =>
    loadStorage(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS)
  )
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    loadStorage(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS)
  )
  const [schedule, setSchedule] = useState<DoctorScheduleDay[]>(() => {
    const raw = loadStorage(STORAGE_KEYS.SCHEDULE, INITIAL_SCHEDULE)
    return raw.map((day: DoctorScheduleDay) => {
      if (Array.isArray(day.intervals) && day.intervals.length > 0) {
        return day as DoctorScheduleDay
      }
      if (day.isAvailable && day.startTime && day.endTime) {
        return {
          ...day,
          intervals: [{ startTime: day.startTime, endTime: day.endTime }],
        } as DoctorScheduleDay
      }
      return {
        ...day,
        intervals: [],
      } as DoctorScheduleDay
    })
  })
  const [blackoutDates, setBlackoutDates] = useState<BlackoutDate[]>(() =>
    loadStorage(STORAGE_KEYS.BLACKOUT, INITIAL_BLACKOUT_DATES)
  )
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS)
  )
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS)
  )
  const [reviews, setReviews] = useState<ReviewItem[]>(() =>
    loadStorage(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS)
  )
  const [disputes, setDisputes] = useState<DisputeItem[]>(() =>
    loadStorage(STORAGE_KEYS.DISPUTES, INITIAL_DISPUTES)
  )
  const [auditSessions] = useState<AuditSession[]>(() =>
    loadStorage(STORAGE_KEYS.AUDIT, INITIAL_AUDIT_SESSIONS)
  )
  const [medicalRecords] = useState<MedicalRecordItem[]>(() =>
    loadStorage(STORAGE_KEYS.RECORDS, INITIAL_MEDICAL_RECORDS)
  )

  // Selected identities for mock sessions
  const [currentPatientId] = useState<string>('pat-101')
  const [currentDoctorId, setCurrentDoctorId] = useState<string>('doc-001')

  // Auto-sync state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE, currentRole)
  }, [currentRole])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(doctors))
  }, [doctors])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients))
  }, [patients])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments))
  }, [appointments])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(schedule))
  }, [schedule])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BLACKOUT, JSON.stringify(blackoutDates))
  }, [blackoutDates])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications))
  }, [notifications])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews))
  }, [reviews])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISPUTES, JSON.stringify(disputes))
  }, [disputes])

  // Realtime Supabase Data Synchronization
  useEffect(() => {
    if (!isSupabaseConfigured) return

    let isMounted = true

    const loadData = async () => {
      try {
        // Fetch verified doctors
        const { data: dbDoctors } = await supabase
          .from('doctors')
          .select('*, profiles(full_name, full_name_bn, email, phone)')
          .eq('status', 'active')

        if (isMounted && dbDoctors && dbDoctors.length > 0) {
          const mappedDocs: Doctor[] = dbDoctors.map((d: any) => ({
            id: d.custom_id || d.id,
            name: d.profiles?.full_name || 'Dr. Specialist',
            nameBn: d.profiles?.full_name_bn || d.profiles?.full_name || 'ডা. বিশেষজ্ঞ',
            degrees: d.degrees,
            specialty: d.specialty,
            specialtyBn: d.specialty_bn || d.specialty,
            experienceYears: d.experience_years,
            affiliation: d.affiliation,
            affiliationBn: d.affiliation_bn || d.affiliation,
            rating: Number(d.rating) || 5.0,
            reviewCount: d.review_count || 0,
            languages: d.languages || ['English', 'Bengali'],
            languagesBn: d.languages_bn || ['ইংরেজি', 'বাংলা'],
            consultationFee: d.consultation_fee,
            currency: d.currency || '৳',
            nextAvailable: 'Tomorrow, 10:00 AM',
            nextAvailableBn: 'আগামীকাল, সকাল ১০:০০',
            isOnline: d.is_online,
            gender: d.gender,
            isVerified: d.is_verified,
            status: d.status,
            bmdcRegNumber: d.bmdc_reg_number,
            email: d.profiles?.email,
            phone: d.profiles?.phone,
            about: d.about || '',
            aboutBn: d.about_bn || d.about || '',
          }))
          setDoctors(mappedDocs)
        }

        // Fetch appointments
        const { data: dbApts } = await supabase
          .from('appointments')
          .select(`
            *,
            patients(custom_id, profiles(full_name, full_name_bn, phone)),
            doctors(custom_id, specialty, specialty_bn, profiles(full_name, full_name_bn))
          `)
          .order('appointment_date', { ascending: false })

        if (isMounted && dbApts && dbApts.length > 0) {
          const mappedApts: Appointment[] = dbApts.map((a: any) => ({
            id: a.custom_id || a.id,
            patientId: a.patients?.custom_id || a.patient_id,
            patientName: a.patients?.profiles?.full_name || 'Patient',
            patientNameBn: a.patients?.profiles?.full_name_bn || 'রোগী',
            patientPhone: a.patients?.profiles?.phone || '',
            doctorId: a.doctors?.custom_id || a.doctor_id,
            doctorName: a.doctors?.profiles?.full_name || 'Doctor',
            doctorNameBn: a.doctors?.profiles?.full_name_bn || 'ডাক্তার',
            doctorSpecialty: a.doctors?.specialty || '',
            doctorSpecialtyBn: a.doctors?.specialty_bn || a.doctors?.specialty || '',
            date: a.appointment_date,
            time: a.start_time?.substring(0, 5) || '10:00',
            durationMinutes: a.duration_minutes || 20,
            consultationFee: a.consultation_fee,
            doctorShare: a.doctor_share,
            platformFee: a.platform_fee,
            reschedulingFee: a.rescheduling_fee,
            status: a.status,
            paymentStatus: a.payment_status,
            reasonForVisit: a.reason_for_visit,
            symptoms: a.symptoms || [],
            notes: a.clinical_notes,
            prescription: a.prescription,
            meetingRoomId: a.meeting_room_id,
            isDelayed: a.is_delayed,
            delayMinutes: a.delay_minutes,
            delayReason: a.delay_reason,
            cancellationReason: a.cancellation_reason,
            createdAt: a.created_at,
          }))
          setAppointments(mappedApts)
        }
      } catch (err) {
        console.warn('Initial Supabase fetch fallback to local cache:', err)
      }
    }

    loadData()

    // Realtime channel for appointments sync between Web and Mobile
    const aptChannel = supabase
      .channel('realtime:appointments')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        () => {
          loadData()
        }
      )
      .subscribe()

    // Realtime channel for notifications
    const notifChannel = supabase
      .channel('realtime:notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          const newNotif = payload.new as any
          setNotifications((prev) => [
            {
              id: newNotif.id,
              recipientRole: newNotif.recipient_role,
              recipientId: newNotif.recipient_id,
              title: newNotif.title,
              titleBn: newNotif.title_bn,
              message: newNotif.message,
              messageBn: newNotif.message_bn,
              timestamp: 'Just now',
              read: newNotif.read,
              category: newNotif.category,
              link: newNotif.link,
            },
            ...prev,
          ])
        }
      )
      .subscribe()

    return () => {
      isMounted = false
      supabase.removeChannel(aptChannel)
      supabase.removeChannel(notifChannel)
    }
  }, [])

  const setCurrentRole = (role: Role) => {
    setCurrentRoleState(role)
    localStorage.setItem(STORAGE_KEYS.ROLE, role)
  }

  const currentPatient =
    patients.find((p) => p.id === currentPatientId) || patients[0] || INITIAL_PATIENTS[0]
  const currentDoctor =
    doctors.find((d) => d.id === currentDoctorId) || doctors[0] || MOCK_DOCTORS[0]

  const selectDoctor = (id: string) => {
    if (doctors.some((d) => d.id === id)) {
      setCurrentDoctorId(id)
    }
  }

  // Patient Booking
  const bookAppointment = ({
    doctorId,
    date,
    time,
    reason,
    symptoms = [],
    paymentMethod,
  }: {
    doctorId: string
    date: string
    time: string
    reason: string
    symptoms?: string[]
    paymentMethod: 'bKash' | 'Nagad' | 'Visa/Mastercard'
  }) => {
    const doc = doctors.find((d) => d.id === doctorId)
    if (!doc) {
      return { success: false, error: 'Doctor not found' }
    }

    // Check if slot already booked
    const isSlotTaken = appointments.some(
      (a) =>
        a.doctorId === doctorId &&
        a.date === date &&
        a.time === time &&
        a.status !== 'CANCELLED'
    )
    if (isSlotTaken) {
      return { success: false, error: 'This slot has already been booked by another patient.' }
    }

    const fee = doc.consultationFee
    // Standard platform fee split: 75% doctor, 25% platform (e.g. ৳600 doctor, ৳200 platform for ৳800)
    const platformFee = Math.round(fee * 0.25)
    const doctorShare = fee - platformFee

    const newAptId = `APT-${Math.floor(8500 + Math.random() * 1000)}`
    const now = new Date()
    const formattedNow = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`

    const newAppointment: Appointment = {
      id: newAptId,
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      patientNameBn: currentPatient.nameBn,
      patientPhone: currentPatient.phone,
      doctorId: doc.id,
      doctorName: doc.name,
      doctorNameBn: doc.nameBn,
      doctorSpecialty: doc.specialty,
      doctorSpecialtyBn: doc.specialtyBn,
      date,
      time,
      durationMinutes: 20,
      consultationFee: fee,
      doctorShare,
      platformFee,
      status: 'UPCOMING',
      paymentStatus: 'PAID',
      reasonForVisit: reason || 'General telemedicine consultation',
      symptoms,
      meetingRoomId: `meetdoc-${newAptId.toLowerCase()}`,
      createdAt: formattedNow,
    }

    const newTransaction: Transaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      appointmentId: newAptId,
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      doctorId: doc.id,
      doctorName: doc.name,
      totalAmount: fee,
      doctorShare,
      platformFee,
      paymentMethod,
      status: 'PAID',
      date: formattedNow,
    }

    const patNotif: NotificationItem = {
      id: `notif-${Date.now()}-1`,
      recipientRole: 'patient',
      recipientId: currentPatient.id,
      title: 'Appointment Booked Successfully',
      titleBn: 'অ্যাপয়েন্টমেন্ট সফলভাবে বুক হয়েছে',
      message: `Your appointment with ${doc.name} is scheduled for ${date} at ${time}.`,
      messageBn: `${doc.nameBn}-এর সাথে ${date} তারিখ ${time} সময়ে আপনার অ্যাপয়েন্টমেন্ট নিশ্চিত হয়েছে।`,
      timestamp: 'Just now',
      read: false,
      category: 'appointment',
      link: '/patient/appointments',
    }

    const docNotif: NotificationItem = {
      id: `notif-${Date.now()}-2`,
      recipientRole: 'doctor',
      recipientId: doc.id,
      title: 'New Consultation Booked',
      titleBn: 'নতুন পরামর্শ বুকিং',
      message: `${currentPatient.name} booked a session for ${date} at ${time}.`,
      messageBn: `${currentPatient.nameBn} ${date} তারিখ ${time} সময়ের জন্য বুকিং করেছেন।`,
      timestamp: 'Just now',
      read: false,
      category: 'appointment',
      link: '/doctor/appointments',
    }

    setAppointments((prev) => [newAppointment, ...prev])
    setTransactions((prev) => [newTransaction, ...prev])
    setNotifications((prev) => [patNotif, docNotif, ...prev])

    // Background Remote Sync to Supabase
    if (isSupabaseConfigured) {
      supabase
        .rpc('book_appointment_slot', {
          p_doctor_id: doc.id,
          p_date: date,
          p_start_time: time.length === 5 ? `${time}:00` : time,
          p_reason: reason || 'Telemedicine health consultation',
          p_symptoms: symptoms,
          p_payment_method: paymentMethod,
        })
        .then(({ data, error }) => {
          if (error) console.warn('Supabase remote booking notice:', error.message)
          else if (data?.custom_id) console.log('Appointment synchronized to Supabase:', data.custom_id)
        })
    }

    return { success: true, appointmentId: newAptId }
  }

  // Patient Rescheduling
  const rescheduleAppointment = (appointmentId: string, newDate: string, newTime: string) => {
    const apt = appointments.find((a) => a.id === appointmentId)
    if (!apt) return { success: false, error: 'Appointment not found' }

    // Rule: Patient rescheduling is allowed only at least one calendar day before the appointment
    const aptDate = new Date(apt.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    aptDate.setHours(0, 0, 0, 0)
    const diffTime = aptDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 1) {
      return {
        success: false,
        error:
          'Rescheduling is permitted only at least one calendar day prior to the scheduled date.',
      }
    }

    // Check if new slot taken
    const isSlotTaken = appointments.some(
      (a) =>
        a.doctorId === apt.doctorId &&
        a.date === newDate &&
        a.time === newTime &&
        a.id !== appointmentId &&
        a.status !== 'CANCELLED'
    )
    if (isSlotTaken) {
      return { success: false, error: 'The selected replacement slot is already occupied.' }
    }

    const reschedulingFee = 300 // Fixed ৳300 rescheduling fee per prompt
    const now = new Date()
    const formattedNow = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`

    // Create ৳300 rescheduling fee transaction
    const feeTxn: Transaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientName: apt.patientName,
      doctorId: apt.doctorId,
      doctorName: apt.doctorName,
      totalAmount: reschedulingFee,
      doctorShare: 150,
      platformFee: 150,
      paymentMethod: 'Demo Credit',
      status: 'PAID',
      date: formattedNow,
    }

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientRole: 'patient',
      recipientId: apt.patientId,
      title: 'Appointment Rescheduled',
      titleBn: 'অ্যাপয়েন্টমেন্ট পুনর্নির্ধারিত হয়েছে',
      message: `Your appointment with ${apt.doctorName} was shifted to ${newDate} at ${newTime} (৳300 rescheduling fee applied).`,
      messageBn: `${apt.doctorNameBn}-এর সাথে অ্যাপয়েন্টমেন্ট ${newDate} তারিখ ${newTime}-এ সরানো হয়েছে (পুনর্নির্ধারণ ফি ৳৩০০ প্রযোজ্য)।`,
      timestamp: 'Just now',
      read: false,
      category: 'reschedule',
      link: '/patient/appointments',
    }

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? {
              ...a,
              date: newDate,
              time: newTime,
              status: 'RESCHEDULED',
              reschedulingFee,
            }
          : a
      )
    )
    setTransactions((prev) => [feeTxn, ...prev])
    setNotifications((prev) => [notif, ...prev])

    // Background Remote Sync to Supabase
    if (isSupabaseConfigured) {
      supabase
        .rpc('reschedule_appointment', {
          p_appointment_id: appointmentId,
          p_new_date: newDate,
          p_new_start_time: newTime.length === 5 ? `${newTime}:00` : newTime,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase remote reschedule notice:', error.message)
        })
    }

    return { success: true }
  }

  // Patient Cancellation
  const cancelAppointment = (appointmentId: string, reason: string) => {
    const apt = appointments.find((a) => a.id === appointmentId)
    if (!apt) return { success: false, error: 'Appointment not found' }

    const aptDate = new Date(`${apt.date}T${apt.time}:00`)
    const now = new Date()
    const diffHours = (aptDate.getTime() - now.getTime()) / (1000 * 60 * 60)

    let refundType: 'full' | 'partial' | 'forfeited' = 'forfeited'
    let refundAmount = 0

    if (diffHours >= 24) {
      // Cancellation at least one calendar day in advance offers partial refund / credit
      refundType = 'partial'
      refundAmount = Math.round(apt.consultationFee * 0.8) // 80% refund / credit
    } else {
      // Cancellation less than 24h forfeits fee
      refundType = 'forfeited'
      refundAmount = 0
    }

    const nowFormatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? {
              ...a,
              status: 'CANCELLED',
              cancellationReason: reason,
              cancelledAt: nowFormatted,
              paymentStatus: refundType === 'partial' ? 'REFUNDED' : a.paymentStatus,
            }
          : a
      )
    )

    if (refundType === 'partial') {
      setTransactions((prev) =>
        prev.map((t) =>
          t.appointmentId === appointmentId
            ? {
                ...t,
                status: 'REFUNDED',
                refundReason: `Cancelled in advance (${reason}). ৳${refundAmount} refunded to patient account.`,
                refundedAt: nowFormatted,
              }
            : t
        )
      )
    }

    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientRole: 'patient',
      recipientId: apt.patientId,
      title: 'Appointment Cancelled',
      titleBn: 'অ্যাপয়েন্টমেন্ট বাতিল করা হয়েছে',
      message:
        refundType === 'partial'
          ? `Your appointment was cancelled. A refund credit of ৳${refundAmount} has been processed.`
          : `Your appointment was cancelled within 24 hours. Per platform policy, the consultation fee is forfeited.`,
      messageBn:
        refundType === 'partial'
          ? `আপনার অ্যাপয়েন্টমেন্ট বাতিল করা হয়েছে। ৳${refundAmount} রিফান্ড ক্রেডিট প্রক্রিয়াধীন।`
          : `২৪ ঘণ্টার মধ্যে বাতিল করায় প্ল্যাটফর্মের নীতিমালা অনুযায়ী ফি বাজেয়াপ্ত করা হয়েছে।`,
      timestamp: 'Just now',
      read: false,
      category: 'cancellation',
      link: '/patient/appointments',
    }

    setNotifications((prev) => [notif, ...prev])

    // Background Remote Sync to Supabase
    if (isSupabaseConfigured) {
      supabase
        .rpc('cancel_appointment_patient', {
          p_appointment_id: appointmentId,
          p_reason: reason,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase remote cancellation notice:', error.message)
        })
    }

    return { success: true, refundType }
  }

  // Doctor Single / Bulk Schedule Push
  const doctorDelayAppointments = (
    appointmentIds: string[],
    delayMinutes: number,
    reason: string
  ) => {
    let delayedCount = 0
    let conflictCount = 0

    const updatedApts = [...appointments]

    appointmentIds.forEach((id) => {
      const idx = updatedApts.findIndex((a) => a.id === id)
      if (idx === -1) return

      const apt = updatedApts[idx]
      const [hStr, mStr] = apt.time.split(':')
      const totalMinutes = parseInt(hStr, 10) * 60 + parseInt(mStr, 10) + delayMinutes

      const newHours = Math.floor(totalMinutes / 60)
      const newMinutes = totalMinutes % 60
      const formattedTime = `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(
        2,
        '0'
      )}`

      // 10:00 PM (22:00) to 11:00 PM (23:00) is the emergency safety buffer!
      // If it moves beyond 23:00, it cannot be safely fit today -> conflict!
      if (newHours >= 23) {
        conflictCount++
        updatedApts[idx] = {
          ...apt,
          isDelayed: true,
          delayMinutes,
          delayReason: `${reason} (Pushed past 11:00 PM buffer — awaiting patient approval for next day)`,
        }
      } else {
        delayedCount++
        updatedApts[idx] = {
          ...apt,
          time: formattedTime,
          isDelayed: true,
          delayMinutes,
          delayReason: reason,
        }
      }
    })

    setAppointments(updatedApts)

    // Notify affected patients
    const newNotifs: NotificationItem[] = appointmentIds.map((id, index) => {
      const apt = updatedApts.find((a) => a.id === id)
      return {
        id: `notif-delay-${Date.now()}-${index}`,
        recipientRole: 'patient',
        recipientId: apt?.patientId || 'pat-101',
        title: 'Doctor Schedule Delay Notice',
        titleBn: 'ডাক্তারের শিডিউল বিলম্ব নোটিশ',
        message: `Dr. ${apt?.doctorName || 'Your doctor'} has rescheduled by ${delayMinutes} minutes due to: ${reason}. New time: ${apt?.time}.`,
        messageBn: `ডা. ${apt?.doctorNameBn || ''} জরুরি কারণে শিডিউল ${delayMinutes} মিনিট পেছাতে বাধ্য হয়েছেন। নতুন সময়: ${apt?.time}।`,
        timestamp: 'Just now',
        read: false,
        category: 'reschedule',
        link: '/patient/appointments',
      }
    })

    setNotifications((prev) => [...newNotifs, ...prev])

    // Background Remote Sync to Supabase
    if (isSupabaseConfigured) {
      supabase
        .rpc('doctor_delay_appointments', {
          p_appointment_ids: appointmentIds,
          p_delay_minutes: delayMinutes,
          p_reason: reason,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase remote delay notice:', error.message)
        })
    }

    return {
      success: true,
      delayedCount,
      conflictCount,
      message: `Adjusted ${delayedCount} appointment(s). ${
        conflictCount > 0
          ? `${conflictCount} appointment(s) exceeded the 11:00 PM buffer and await patient alternative choice.`
          : 'All appointments shifted into subsequent available slots.'
      }`,
    }
  }

  // Doctor availability & blackout
  const updateSchedule = (newSchedule: DoctorScheduleDay[]) => {
    setSchedule(newSchedule)
  }

  const addBlackoutDate = (date: string, reason: string, reasonBn?: string) => {
    const newBlk: BlackoutDate = {
      id: `blk-${Date.now()}`,
      doctorId: currentDoctor.id,
      date,
      reason,
      reasonBn: reasonBn || reason,
    }
    setBlackoutDates((prev) => [...prev, newBlk])
  }

  const removeBlackoutDate = (id: string) => {
    setBlackoutDates((prev) => prev.filter((b) => b.id !== id))
  }

  // Doctor Consultation & Notes
  const saveClinicalNotes = (
    appointmentId: string,
    notes: string,
    prescription?: Appointment['prescription']
  ) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === appointmentId
          ? {
              ...a,
              notes,
              prescription: prescription || a.prescription,
            }
          : a
      )
    )
  }

  const completeConsultation = (appointmentId: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? { ...a, status: 'COMPLETED' } : a))
    )
  }

  const updateDoctorProfile = (doctorId: string, updates: Partial<Doctor>) => {
    setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, ...updates } : d)))
  }

  // Admin Actions
  const addDoctor = (doctorData: Omit<Doctor, 'id'>) => {
    const newDoc: Doctor = {
      ...doctorData,
      id: `doc-${String(doctors.length + 1).padStart(3, '0')}`,
      rating: 5.0,
      reviewCount: 0,
      currency: '৳',
      isVerified: true,
      status: 'active',
    }
    setDoctors((prev) => [...prev, newDoc])
  }

  const updateDoctor = (doctorId: string, updates: Partial<Doctor>) => {
    setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, ...updates } : d)))
  }

  const toggleDoctorStatus = (doctorId: string) => {
    setDoctors((prev) =>
      prev.map((d) =>
        d.id === doctorId
          ? { ...d, status: d.status === 'inactive' ? 'active' : 'inactive' }
          : d
      )
    )
  }

  const toggleDoctorVerification = (doctorId: string) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === doctorId ? { ...d, isVerified: !d.isVerified } : d))
    )
  }

  const updatePatientStatus = (patientId: string, status: 'active' | 'suspended') => {
    setPatients((prev) => prev.map((p) => (p.id === patientId ? { ...p, status } : p)))
  }

  const updatePatientProfile = (patientId: string, updates: Partial<PatientProfile>) => {
    setPatients((prev) => prev.map((p) => (p.id === patientId ? { ...p, ...updates } : p)))
  }

  const moderateReview = (reviewId: string, status: 'visible' | 'hidden' | 'under_review') => {
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, status } : r)))
  }

  const resolveDispute = (disputeId: string, notes: string, grantRefund: boolean) => {
    setDisputes((prev) =>
      prev.map((d) =>
        d.id === disputeId
          ? {
              ...d,
              status: grantRefund ? 'RESOLVED' : 'REJECTED',
              resolutionNotes: notes,
              refundGranted: grantRefund,
            }
          : d
      )
    )
  }

  const processRefund = (transactionId: string, refundReason: string) => {
    const now = new Date()
    const formatted = `${now.toISOString().split('T')[0]} ${now.toTimeString().substring(0, 5)}`

    setTransactions((prev) =>
      prev.map((t) =>
        t.id === transactionId
          ? {
              ...t,
              status: 'REFUNDED',
              refundReason,
              refundedAt: formatted,
            }
          : t
      )
    )
  }

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const unreadNotificationCount = notifications.filter(
    (n) => n.recipientRole === currentRole && !n.read
  ).length

  const resetAllData = () => {
    localStorage.clear()
    setDoctors(MOCK_DOCTORS)
    setPatients(INITIAL_PATIENTS)
    setAppointments(INITIAL_APPOINTMENTS)
    setSchedule(INITIAL_SCHEDULE)
    setBlackoutDates(INITIAL_BLACKOUT_DATES)
    setTransactions(INITIAL_TRANSACTIONS)
    setNotifications(INITIAL_NOTIFICATIONS)
    setReviews(INITIAL_REVIEWS)
    setDisputes(INITIAL_DISPUTES)
  }

  return (
    <AppContext.Provider
      value={{
        currentRole,
        setCurrentRole,
        currentPatient,
        currentDoctor,
        selectDoctor,
        doctors,
        patients,
        appointments,
        schedule,
        blackoutDates,
        transactions,
        notifications,
        reviews,
        disputes,
        auditSessions,
        medicalRecords,
        bookAppointment,
        rescheduleAppointment,
        cancelAppointment,
        updateSchedule,
        addBlackoutDate,
        removeBlackoutDate,
        doctorDelayAppointments,
        saveClinicalNotes,
        completeConsultation,
        updateDoctorProfile,
        addDoctor,
        updateDoctor,
        toggleDoctorStatus,
        toggleDoctorVerification,
        updatePatientStatus,
        updatePatientProfile,
        moderateReview,
        resolveDispute,
        processRefund,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        unreadNotificationCount,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
