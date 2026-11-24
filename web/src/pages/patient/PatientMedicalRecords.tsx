import { useState } from 'react'
import {
  FileTextIcon,
  DownloadIcon,
  PlusIcon,
  CloseIcon,
  GlobeIcon,
  SparklesIcon,
} from '../../components/Icons'
import { useLanguage } from '../../context/useLanguage'
import { useApp } from '../../context/AppContext'
import { supabase, isSupabaseConfigured } from '../../lib/supabase'
import type { MedicalRecordItem } from '../../types/models'

export const PatientMedicalRecords = () => {
  const { language } = useLanguage()
  const { medicalRecords, currentPatient } = useApp()

  const [recordsList, setRecordsList] = useState<MedicalRecordItem[]>(medicalRecords)
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecordItem | null>(recordsList[0] || null)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadedFileName, setUploadedFileName] = useState('')
  const [uploadedDocType, setUploadedDocType] = useState<'Prescription' | 'Lab Report' | 'Imaging'>('Lab Report')
  const [interpretationLang, setInterpretationLang] = useState<'en' | 'bn'>('en')
  const [uploadSuccess, setUploadSuccess] = useState(false)

  const handleSimulateUpload = (e: React.FormEvent) => {
    e.preventDefault()
    if (!uploadedFileName.trim()) return

    const newRecord: MedicalRecordItem = {
      id: `REC-${Math.floor(10 + Math.random() * 90)}`,
      patientId: currentPatient.id,
      title: uploadedFileName.replace(/\.[^/.]+$/, ''),
      titleBn: uploadedFileName.replace(/\.[^/.]+$/, ''),
      type: uploadedDocType,
      doctorName: 'Uploaded by Patient (Pending Verification)',
      date: new Date().toISOString().split('T')[0],
      fileName: uploadedFileName,
      fileSize: '650 KB',
      interpretation: {
        summary: 'Patient self-uploaded clinical document for telemedicine archive.',
        summaryBn: 'টেলিমেডিসিন সংরক্ষণের জন্য রোগী কর্তৃক আপলোডকৃত স্বাস্থ্য নথি।',
        findings: ['Document archived in HIPAA-compliant vault', 'Available to consulting doctor during visit'],
        findingsBn: ['এইচআইপিএএ সুরক্ষিত ভল্টে সংরক্ষিত', 'পরামর্শ চলাকালীন ডাক্তারের কাছে দৃশ্যমান হবে'],
        medicines: [],
      },
    }

    setRecordsList((prev) => [newRecord, ...prev])
    setSelectedRecord(newRecord)
    setUploadSuccess(true)

    // Remote sync to Supabase medical_records
    if (isSupabaseConfigured) {
      supabase
        .from('medical_records')
        .insert({
          patient_id: currentPatient.id,
          record_type: uploadedDocType === 'Prescription' ? 'prescription' : uploadedDocType === 'Lab Report' ? 'lab_report' : 'imaging',
          title: uploadedFileName.replace(/\.[^/.]+$/, ''),
          title_bn: uploadedFileName.replace(/\.[^/.]+$/, ''),
          file_path: `patient/${currentPatient.id}/${uploadedFileName}`,
          file_size_bytes: 665600,
          mime_type: 'application/pdf',
          interpretation_data: newRecord.interpretation,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase medical record sync notice:', error.message)
        })
    }

    setTimeout(() => {
      setShowUploadModal(false)
      setUploadSuccess(false)
      setUploadedFileName('')
    }, 1000)
  }

  const handleSimulatedDownload = (fileName: string) => {
    alert(`[Demo Mode] Simulated download initiated for "${fileName}". Secure PDF ready.`)
  }

  return (
    <div>
      {/* Page Header & Upload Action */}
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
            {language === 'bn' ? 'ডিজিটাল মেডিকেল রেকর্ড ও প্রেসক্রিপশন ভিউয়ার' : 'Medical Records & Prescription Vault'}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {language === 'bn'
              ? 'আপনার সকল ই-প্রেসক্রিপশন, ডায়াগনস্টিক রিপোর্ট এবং এআই প্রেসক্রিপশন ইন্টারপ্রিটেশন।'
              : 'Secure HIPAA health vault with structured prescription breakdowns and report previews.'}
          </span>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowUploadModal(true)}
          style={{ gap: '6px' }}
        >
          <PlusIcon size={16} />
          <span>{language === 'bn' ? 'নথি আপলোড করুন' : 'Upload Document (Demo)'}</span>
        </button>
      </div>

      {/* Main Two-Pane View: Records List on Left, Preview/Interpretation on Right */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 420px) 1fr',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Documents List */}
        <div className="dashboard-card" style={{ padding: '1rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 10px', color: 'var(--color-text-title)' }}>
            {language === 'bn' ? 'সংরক্ষিত নথিসমূহ' : 'Archived Records'} ({recordsList.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {recordsList.map((rec) => {
              const isSelected = selectedRecord?.id === rec.id
              return (
                <div
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: isSelected ? 'var(--color-primary-light)' : 'var(--color-bg-card-alt)',
                    border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-bg-card)',
                          color: isSelected ? '#ffffff' : 'var(--color-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <FileTextIcon size={18} />
                      </div>
                      <div>
                        <strong style={{ fontSize: '0.88rem', color: 'var(--color-text-title)' }}>
                          {language === 'bn' ? rec.titleBn : rec.title}
                        </strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          {rec.doctorName}
                        </div>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '9999px',
                        backgroundColor:
                          rec.type === 'Prescription'
                            ? '#dcfce7'
                            : rec.type === 'Lab Report'
                            ? '#e0f2fe'
                            : '#fef3c7',
                        color:
                          rec.type === 'Prescription'
                            ? '#166534'
                            : rec.type === 'Lab Report'
                            ? '#0369a1'
                            : '#92400e',
                      }}
                    >
                      {rec.type}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '8px',
                      paddingTop: '6px',
                      borderTop: '1px dashed var(--color-border)',
                      fontSize: '0.75rem',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    <span>{rec.date} • {rec.fileSize}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleSimulatedDownload(rec.fileName)
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-primary)',
                        cursor: 'pointer',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <DownloadIcon size={12} />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column: Selected Record Details & Structured Interpretation */}
        {selectedRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Record Overview Card */}
            <div className="dashboard-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <span className="role-badge-pill role-badge-patient" style={{ marginBottom: '6px' }}>
                    {selectedRecord.type}
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '4px 0', color: 'var(--color-text-title)' }}>
                    {language === 'bn' ? selectedRecord.titleBn : selectedRecord.title}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    Issued by: <strong>{selectedRecord.doctorName}</strong> on {selectedRecord.date}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleSimulatedDownload(selectedRecord.fileName)}
                  style={{ gap: '6px', fontSize: '0.85rem' }}
                >
                  <DownloadIcon size={16} />
                  <span>{language === 'bn' ? 'নথি ডাউনলোড' : 'Download Document'}</span>
                </button>
              </div>

              {/* Simulated Document Preview Strip */}
              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '1rem',
                  backgroundColor: 'var(--color-bg-card-alt)',
                  borderRadius: '10px',
                  border: '1px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '8px',
                    backgroundColor: '#fee2e2',
                    color: '#e11d48',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                  }}
                >
                  PDF
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--color-text-title)' }}>
                    {selectedRecord.fileName}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    Size: {selectedRecord.fileSize} • 256-Bit SSL Encrypted Preview Ready
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-secondary)', fontWeight: 600 }}>
                  ✓ Verified File
                </span>
              </div>
            </div>

            {/* Prescription & Clinical Interpretation Panel */}
            {selectedRecord.interpretation && (
              <div className="dashboard-card">
                <div className="dashboard-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SparklesIcon size={20} className="text-teal" />
                    <div>
                      <h4 className="dashboard-card-title" style={{ fontSize: '1.05rem' }}>
                        {language === 'bn' ? 'প্রেসক্রিপশন ও রিপোর্ট ব্যাখ্যা প্যানেল' : 'Prescription Interpretation Panel'}
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {language === 'bn' ? 'রোগীদের সহজবোধ্য ব্যাখ্যার জন্য প্রস্তুত' : 'Simulated patient-friendly guidance'}
                      </span>
                    </div>
                  </div>

                  {/* Language Toggle for Interpretation (Bangla ↔ English) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <GlobeIcon size={16} className="text-teal" />
                    <button
                      type="button"
                      className={`filter-btn-pill ${interpretationLang === 'en' ? 'active' : ''}`}
                      onClick={() => setInterpretationLang('en')}
                      style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      className={`filter-btn-pill ${interpretationLang === 'bn' ? 'active' : ''}`}
                      onClick={() => setInterpretationLang('bn')}
                      style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                    >
                      বাংলা
                    </button>
                  </div>
                </div>

                {/* Simulated Disclaimer */}
                <div
                  style={{
                    padding: '8px 12px',
                    backgroundColor: 'var(--color-sky-light)',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    color: 'var(--color-text-body)',
                    marginBottom: '1rem',
                  }}
                >
                  <strong>Notice:</strong> This panel translates clinical terminology into patient-friendly instructions. Always follow your prescribing doctor's exact verbal recommendations.
                </div>

                {/* Summary */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--color-text-title)' }}>
                    {interpretationLang === 'bn' ? 'ক্লিনিক্যাল সারাংশ:' : 'Clinical Summary:'}
                  </strong>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-body)', margin: '4px 0', lineHeight: 1.5 }}>
                    {interpretationLang === 'bn'
                      ? selectedRecord.interpretation.summaryBn
                      : selectedRecord.interpretation.summary}
                  </p>
                </div>

                {/* Key Findings */}
                {selectedRecord.interpretation.findings.length > 0 && (
                  <div style={{ marginBottom: '1.25rem' }}>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--color-text-title)' }}>
                      {interpretationLang === 'bn' ? 'মূল ফলাফল ও পর্যবেক্ষণ:' : 'Key Diagnostic Findings:'}
                    </strong>
                    <ul style={{ paddingLeft: '1.25rem', margin: '6px 0 0', fontSize: '0.85rem', color: 'var(--color-text-body)' }}>
                      {(interpretationLang === 'bn'
                        ? selectedRecord.interpretation.findingsBn
                        : selectedRecord.interpretation.findings
                      ).map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Prescribed Medications Table */}
                {selectedRecord.interpretation.medicines.length > 0 && (
                  <div>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--color-text-title)', display: 'block', marginBottom: '8px' }}>
                      {interpretationLang === 'bn' ? 'প্রেসক্রিপশন অনুযায়ী ওষুধ ও সেবনবিধি:' : 'Prescribed Medications & Dosages:'}
                    </strong>
                    <div className="responsive-table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Medicine</th>
                            <th>Dosage</th>
                            <th>Frequency</th>
                            <th>Patient Instructions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRecord.interpretation.medicines.map((med, idx) => (
                            <tr key={idx}>
                              <td><strong>{med.name}</strong></td>
                              <td>{med.dosage}</td>
                              <td>{med.frequency}</td>
                              <td>
                                {interpretationLang === 'bn' ? med.instructionsBn : med.instructions}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upload Modal (Simulated demo file selection) */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {language === 'bn' ? 'মেডিকেল নথি আপলোড করুন' : 'Upload Medical Document'}
              </h3>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowUploadModal(false)}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleSimulateUpload}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  Upload previous diagnostic lab reports, clinical notes, or outside prescriptions for doctor review. (Demo UI simulation only).
                </p>

                <div>
                  <label className="form-label" style={{ fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                    Document Type:
                  </label>
                  <select
                    className="form-input"
                    value={uploadedDocType}
                    onChange={(e) => setUploadedDocType(e.target.value as 'Prescription' | 'Lab Report' | 'Imaging')}
                  >
                    <option value="Lab Report">Lab Report (Blood / Urine / Pathology)</option>
                    <option value="Prescription">Outside Prescription</option>
                    <option value="Imaging">Imaging (X-Ray, MRI, CT, Ultrasound)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label" style={{ fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                    Document File Name:
                  </label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Thyroid-Profile-Oct2026.pdf"
                    value={uploadedFileName}
                    onChange={(e) => setUploadedFileName(e.target.value)}
                  />
                </div>

                <div
                  style={{
                    border: '2px dashed var(--color-border)',
                    borderRadius: '10px',
                    padding: '1.5rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: 'var(--color-bg-card-alt)',
                  }}
                >
                  <FileTextIcon size={32} style={{ color: 'var(--color-primary)', margin: '0 auto 8px' }} />
                  <strong style={{ fontSize: '0.88rem', display: 'block' }}>Choose local PDF/Image file</strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                    Simulated local file picker (Max 15MB)
                  </span>
                </div>

                {uploadSuccess && (
                  <div style={{ padding: '8px 12px', backgroundColor: '#dcfce7', borderRadius: '8px', color: '#166534', fontSize: '0.82rem' }}>
                    ✓ Document successfully indexed in your health vault!
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={!uploadedFileName.trim()}>
                  Save to Vault
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
