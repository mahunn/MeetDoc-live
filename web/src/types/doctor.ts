export interface Doctor {
  id: string
  name: string
  nameBn: string
  degrees: string
  specialty: string
  specialtyBn: string
  experienceYears: number
  affiliation: string
  affiliationBn: string
  rating: number
  reviewCount: number
  languages: string[]
  languagesBn: string[]
  consultationFee: number
  currency: string
  nextAvailable: string
  nextAvailableBn: string
  isOnline: boolean
  gender: 'male' | 'female'
  about: string
  aboutBn: string
  isVerified?: boolean
  status?: 'active' | 'inactive'
  bmdcRegNumber?: string
  email?: string
  phone?: string
}

export type DoctorFilterOptions = {
  searchTerm: string
  specialty: string
  availability: 'all' | 'today' | 'online'
  gender: 'all' | 'female' | 'male'
}
