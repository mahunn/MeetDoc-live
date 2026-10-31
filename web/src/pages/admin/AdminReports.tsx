import { useState, useMemo } from 'react'
import {
  DownloadIcon,
  CalendarIcon,
  FilterIcon,
  StarIcon,
} from '../../components/Icons'
import { useApp } from '../../context/AppContext'

export const AdminReports = () => {
  const { doctors, appointments, transactions } = useApp()

  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year'>('month')
  const [selectedSpecialty, setSelectedSpecialty] = useState('all')

  // Performance metrics per doctor
  const doctorPerformance = useMemo(() => {
    return doctors.map((doc) => {
      const docApts = appointments.filter((a) => a.doctorId === doc.id)
      const completed = docApts.filter((a) => a.status === 'COMPLETED').length
      const cancelled = docApts.filter((a) => a.status === 'CANCELLED').length
      const noShow = docApts.filter((a) => a.status === 'NO_SHOW').length
      const totalVisits = docApts.length

      const revenueGenerated = transactions
        .filter((t) => t.doctorId === doc.id && t.status === 'PAID')
        .reduce((sum, t) => sum + t.totalAmount, 0)

      const docShare = Math.round(revenueGenerated * 0.75)
      const platformCut = revenueGenerated - docShare

      return {
        id: doc.id,
        name: doc.name,
        specialty: doc.specialty,
        fee: doc.consultationFee,
        rating: doc.rating,
        totalVisits,
        completed,
        cancelled,
        noShow,
        revenueGenerated,
        docShare,
        platformCut,
      }
    })
  }, [doctors, appointments, transactions])

  // Filtered performance
  const filteredPerformance = useMemo(() => {
    if (selectedSpecialty === 'all') return doctorPerformance
    return doctorPerformance.filter((d) =>
      d.specialty.toLowerCase().includes(selectedSpecialty.toLowerCase())
    )
  }, [doctorPerformance, selectedSpecialty])

  // Functional CSV Export
  const handleExportCSV = () => {
    const headers = [
      'Doctor ID',
      'Doctor Name',
      'Specialty',
      'Fee (BDT)',
      'Rating',
      'Total Consultations',
      'Completed',
      'Cancelled',
      'No-Show',
      'Gross Revenue (BDT)',
      'Doctor Share (BDT)',
      'Platform Margin (BDT)',
    ]

    const rows = filteredPerformance.map((d) => [
      d.id,
      `"${d.name}"`,
      `"${d.specialty}"`,
      d.fee,
      d.rating,
      d.totalVisits,
      d.completed,
      d.cancelled,
      d.noShow,
      d.revenueGenerated,
      d.docShare,
      d.platformCut,
    ])

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute(
      'download',
      `meetdoc-clinical-report-${new Date().toISOString().split('T')[0]}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div>
      {/* Title & CSV Export Action */}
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
            Clinical & Financial Operations Reports
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            Physician performance metrics, cancellation rates, transaction reconciliation, and CSV export.
          </span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleExportCSV}
          style={{ gap: '6px' }}
        >
          <DownloadIcon size={16} />
          <span>Export Visible Table to CSV</span>
        </button>
      </div>

      {/* Date & Specialty Filters */}
      <div className="dashboard-card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <CalendarIcon size={16} className="text-teal" />
            <button
              type="button"
              className={`filter-btn-pill ${dateRange === 'month' ? 'active' : ''}`}
              onClick={() => setDateRange('month')}
            >
              Current Month
            </button>
            <button
              type="button"
              className={`filter-btn-pill ${dateRange === 'quarter' ? 'active' : ''}`}
              onClick={() => setDateRange('quarter')}
            >
              Quarterly Audit
            </button>
            <button
              type="button"
              className={`filter-btn-pill ${dateRange === 'year' ? 'active' : ''}`}
              onClick={() => setDateRange('year')}
            >
              Year to Date
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FilterIcon size={16} className="text-teal" />
            <select
              className="form-input"
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            >
              <option value="all">All Medical Specialties</option>
              <option value="family">Family Medicine</option>
              <option value="pediatrics">Pediatrics</option>
              <option value="dermatology">Dermatology</option>
              <option value="cardiology">Cardiology</option>
              <option value="mental health">Mental Health</option>
              <option value="neurology">Neurology</option>
            </select>
          </div>
        </div>
      </div>

      {/* Doctor Performance Master Table */}
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            Physician Consultation Performance & Financial Split Breakdown
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            Showing {filteredPerformance.length} providers
          </span>
        </div>

        <div className="responsive-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Doctor ID</th>
                <th>Doctor Name</th>
                <th>Specialty</th>
                <th>Fee</th>
                <th>Rating</th>
                <th>Total Visits</th>
                <th>Completed</th>
                <th>Cancelled</th>
                <th>No-Show</th>
                <th>Gross (BDT)</th>
                <th>Doctor Share</th>
                <th>Platform Margin</th>
              </tr>
            </thead>
            <tbody>
              {filteredPerformance.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.id}</strong></td>
                  <td><strong>{row.name}</strong></td>
                  <td>{row.specialty}</td>
                  <td>৳{row.fee}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <StarIcon size={13} className="star-gold" />
                      <span>{row.rating}</span>
                    </div>
                  </td>
                  <td><strong>{row.totalVisits}</strong></td>
                  <td><span style={{ color: '#16a34a', fontWeight: 600 }}>{row.completed}</span></td>
                  <td><span style={{ color: '#d97706' }}>{row.cancelled}</span></td>
                  <td><span style={{ color: '#ef4444' }}>{row.noShow}</span></td>
                  <td><strong>৳{row.revenueGenerated.toLocaleString()}</strong></td>
                  <td><span style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>৳{row.docShare.toLocaleString()}</span></td>
                  <td><span style={{ color: '#16a34a', fontWeight: 600 }}>৳{row.platformCut.toLocaleString()}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
