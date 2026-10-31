class AuditSession {
  final String id;
  final String appointmentId;
  final String doctorName;
  final String patientName;
  final String startTime;
  final int durationMinutes;
  final String status; // 'ACTIVE' | 'ENDED' | 'PENDING'
  final String verifiedStatus; // 'VERIFIED' | 'UNVERIFIED'
  final String encryption;

  AuditSession({
    required this.id,
    required this.appointmentId,
    required this.doctorName,
    required this.patientName,
    required this.startTime,
    required this.durationMinutes,
    required this.status,
    required this.verifiedStatus,
    this.encryption = 'E2EE (Simulated)',
  });
}

