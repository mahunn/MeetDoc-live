class NotificationItem {
  final String id;
  final String recipientRole; // 'patient' | 'doctor' | 'admin'
  final String recipientId;
  final String title;
  final String titleBn;
  final String message;
  final String messageBn;
  final String timestamp;
  bool read;
  final String category; // 'appointment' | 'reschedule' | 'cancellation' | 'refund' | 'reminder' | 'system'
  final String? link;

  NotificationItem({
    required this.id,
    required this.recipientRole,
    required this.recipientId,
    required this.title,
    required this.titleBn,
    required this.message,
    required this.messageBn,
    required this.timestamp,
    this.read = false,
    required this.category,
    this.link,
  });
}

