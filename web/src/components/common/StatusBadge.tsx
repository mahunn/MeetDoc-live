import { useLanguage } from '../../context/useLanguage'

interface StatusBadgeProps {
  status: string
  className?: string
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const { language } = useLanguage()

  const normalized = status.toUpperCase()

  let badgeClass = 'badge-upcoming'
  let labelEn: string
  let labelBn: string

  switch (normalized) {
    case 'UPCOMING':
      badgeClass = 'badge-upcoming'
      labelEn = 'Upcoming'
      labelBn = 'আসন্ন'
      break
    case 'IN_PROGRESS':
      badgeClass = 'badge-upcoming'
      labelEn = 'In Progress'
      labelBn = 'চলমান'
      break
    case 'COMPLETED':
      badgeClass = 'badge-completed'
      labelEn = 'Completed'
      labelBn = 'সম্পন্ন'
      break
    case 'CANCELLED':
      badgeClass = 'badge-cancelled'
      labelEn = 'Cancelled'
      labelBn = 'বাতিলকৃত'
      break
    case 'RESCHEDULED':
      badgeClass = 'badge-rescheduled'
      labelEn = 'Rescheduled'
      labelBn = 'পুনর্নির্ধারিত'
      break
    case 'NO_SHOW':
      badgeClass = 'badge-no-show'
      labelEn = 'No-Show'
      labelBn = 'অনুপস্থিত'
      break
    case 'PAID':
      badgeClass = 'badge-paid'
      labelEn = 'Paid'
      labelBn = 'পরিশোধিত'
      break
    case 'REFUNDED':
      badgeClass = 'badge-refunded'
      labelEn = 'Refunded'
      labelBn = 'রিফান্ডকৃত'
      break
    case 'CREDITED':
      badgeClass = 'badge-rescheduled'
      labelEn = 'Credited'
      labelBn = 'ক্রেডিট প্রাপ্ত'
      break
    case 'PENDING':
      badgeClass = 'badge-rescheduled'
      labelEn = 'Pending'
      labelBn = 'অপেক্ষমান'
      break
    case 'ACTIVE':
      badgeClass = 'badge-active'
      labelEn = 'Active'
      labelBn = 'সক্রিয়'
      break
    case 'INACTIVE':
    case 'SUSPENDED':
      badgeClass = 'badge-inactive'
      labelEn = 'Inactive'
      labelBn = 'নিষ্ক্রিয়'
      break
    case 'VERIFIED':
      badgeClass = 'badge-completed'
      labelEn = 'Verified'
      labelBn = 'যাচাইকৃত'
      break
    case 'UNVERIFIED':
      badgeClass = 'badge-rescheduled'
      labelEn = 'Unverified'
      labelBn = 'অযাচাইকৃত'
      break
    default:
      labelEn = status
      labelBn = status
  }

  return (
    <span className={`badge-status ${badgeClass} ${className}`}>
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: 'currentColor',
        }}
      />
      <span>{language === 'bn' ? labelBn : labelEn}</span>
    </span>
  )
}
