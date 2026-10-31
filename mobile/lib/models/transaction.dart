class Transaction {
  final String id;
  final String appointmentId;
  final String patientId;
  final String patientName;
  final String doctorId;
  final String doctorName;
  final int totalAmount;
  final int doctorShare;
  final int platformFee;
  final String paymentMethod;
  String status; // 'PAID' | 'REFUNDED' | 'CREDITED' | 'PENDING'
  final String date;
  String? refundReason;
  String? refundedAt;

  Transaction({
    required this.id,
    required this.appointmentId,
    required this.patientId,
    required this.patientName,
    required this.doctorId,
    required this.doctorName,
    required this.totalAmount,
    required this.doctorShare,
    required this.platformFee,
    required this.paymentMethod,
    required this.status,
    required this.date,
    this.refundReason,
    this.refundedAt,
  });
}

