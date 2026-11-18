export type Role = 'patient' | 'doctor' | 'admin'

export interface PatientProfile {
  id: string
  name: string
  nameBn: string
  email: string
  phone: string
  age: number
  gender: 'male' | 'female' | 'other'
  bloodGroup: string
  address: string
  preferredLanguage: 'en' | 'bn'
  emergencyContact: {
    name: string
    relationship: string
    phone: string
  }
  allergies: string[]
  chronicConditions: string[]
  status: 'active' | 'suspended'
  joinedDate: string
}

export type AppointmentStatus =
  | 'UPCOMING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED'
  | 'NO_SHOW'

export type PaymentStatus = 'PAID' | 'REFUNDED' | 'CREDITED' | 'PENDING'

export interface Appointment {
  id: string
  patientId: string
  patientName: string
  patientNameBn: string
  patientPhone: string
  doctorId: string
  doctorName: string
  doctorNameBn: string
  doctorSpecialty: string
  doctorSpecialtyBn: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  durationMinutes: number
  consultationFee: number
  doctorShare: number
  platformFee: number
  reschedulingFee?: number
  status: AppointmentStatus
  paymentStatus: PaymentStatus
  reasonForVisit: string
  symptoms?: string[]
  notes?: string
  prescription?: {
    diagnosis: string
    medicines: Array<{
      name: string
      dosage: string
      frequency: string
      duration: string
      instructions: string
      instructionsBn?: string
    }>
    advice: string
    followUpDate?: string
  }
  createdAt: string
  cancelledAt?: string
  cancellationReason?: string
  rescheduledFromId?: string
  meetingRoomId: string
  isDelayed?: boolean
  delayMinutes?: number
  delayReason?: string
}

export interface TimeInterval {
  id?: string
  startTime: string // "HH:mm" (e.g. "10:00")
  endTime: string   // "HH:mm" (e.g. "13:00")
}

export interface DoctorScheduleDay {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
  isAvailable: boolean
  intervals: TimeInterval[]
  startTime?: string // legacy fallback (e.g. "07:00")
  endTime?: string   // legacy fallback (e.g. "22:00")
  slotDurationMinutes?: number // 30
}

export interface BlackoutDate {
  id: string
  doctorId: string
  date: string // YYYY-MM-DD
  reason: string
  reasonBn?: string
}

export interface Transaction {
  id: string
  appointmentId: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  totalAmount: number
  doctorShare: number
  platformFee: number
  paymentMethod: 'bKash' | 'Nagad' | 'Visa/Mastercard' | 'Bank Transfer' | 'Demo Credit'
  status: PaymentStatus
  date: string // YYYY-MM-DD HH:mm
  refundReason?: string
  refundedAt?: string
}

export interface NotificationItem {
  id: string
  recipientRole: Role
  recipientId: string
  title: string
  titleBn: string
  message: string
  messageBn: string
  timestamp: string
  read: boolean
  category: 'appointment' | 'reschedule' | 'cancellation' | 'refund' | 'reminder' | 'system'
  link?: string
}

export interface ReviewItem {
  id: string
  appointmentId: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  rating: number
  comment: string
  commentBn?: string
  date: string
  status: 'visible' | 'hidden' | 'under_review'
  response?: string
}

export interface DisputeItem {
  id: string
  appointmentId: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  reason: string
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'REJECTED'
  createdAt: string
  resolutionNotes?: string
  refundGranted?: boolean
}

export interface AuditSession {
  id: string
  appointmentId: string
  doctorName: string
  patientName: string
  startTime: string
  durationMinutes: number
  status: 'ACTIVE' | 'ENDED' | 'PENDING'
  verifiedStatus: 'VERIFIED' | 'UNVERIFIED'
  encryption: 'E2EE (Simulated)'
}

export interface MedicalRecordItem {
  id: string
  patientId: string
  title: string
  titleBn: string
  type: 'Prescription' | 'Lab Report' | 'Imaging' | 'Clinical Summary'
  doctorName: string
  date: string
  fileName: string
  fileSize: string
  fileUrl?: string
  interpretation?: {
    summary: string
    summaryBn: string
    findings: string[]
    findingsBn: string[]
    medicines: Array<{
      name: string
      dosage: string
      frequency: string
      instructions: string
      instructionsBn: string
    }>
  }
}

