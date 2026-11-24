class PrescriptionItem {
  final String name;
  final String dosage;
  final String frequency;
  final String duration;
  final String instructions;
  final String? instructionsBn;

  PrescriptionItem({
    required this.name,
    required this.dosage,
    required this.frequency,
    required this.duration,
    required this.instructions,
    this.instructionsBn,
  });
}

class DigitalPrescription {
  final String diagnosis;
  final List<PrescriptionItem> medicines;
  final String advice;
  final String? followUpDate;

  DigitalPrescription({
    required this.diagnosis,
    required this.medicines,
    required this.advice,
    this.followUpDate,
  });
}

class Appointment {
  final String id;
  final String patientId;
  final String patientName;
  final String patientNameBn;
  final String patientPhone;
  final String doctorId;
  final String doctorName;
  final String doctorNameBn;
  final String doctorSpecialty;
  final String doctorSpecialtyBn;
  String date; // YYYY-MM-DD
  String time; // HH:mm
  final int durationMinutes;
  final int consultationFee;
  final int doctorShare;
  final int platformFee;
  int? reschedulingFee;
  String status; // 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED' | 'NO_SHOW'
  String paymentStatus; // 'PAID' | 'REFUNDED' | 'CREDITED' | 'PENDING'
  final String reasonForVisit;
  final List<String> symptoms;
  String? notes;
  DigitalPrescription? prescription;
  final String createdAt;
  String? cancelledAt;
  String? cancellationReason;
  String? rescheduledFromId;
  final String meetingRoomId;
  bool isDelayed;
  int delayMinutes;
  String? delayReason;

  Appointment({
    required this.id,
    required this.patientId,
    required this.patientName,
    required this.patientNameBn,
    required this.patientPhone,
    required this.doctorId,
    required this.doctorName,
    required this.doctorNameBn,
    required this.doctorSpecialty,
    required this.doctorSpecialtyBn,
    required this.date,
    required this.time,
    this.durationMinutes = 20,
    required this.consultationFee,
    required this.doctorShare,
    required this.platformFee,
    this.reschedulingFee,
    required this.status,
    required this.paymentStatus,
    required this.reasonForVisit,
    this.symptoms = const [],
    this.notes,
    this.prescription,
    required this.createdAt,
    this.cancelledAt,
    this.cancellationReason,
    this.rescheduledFromId,
    required this.meetingRoomId,
    this.isDelayed = false,
    this.delayMinutes = 0,
    this.delayReason,
  });
}

