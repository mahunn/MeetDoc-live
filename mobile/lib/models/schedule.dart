class DoctorScheduleDay {
  final String day; // 'Monday' .. 'Sunday'
  bool isAvailable;
  String startTime; // "07:00"
  String endTime;   // "22:00"
  int slotDurationMinutes; // 30

  DoctorScheduleDay({
    required this.day,
    required this.isAvailable,
    this.startTime = '07:00',
    this.endTime = '22:00',
    this.slotDurationMinutes = 30,
  });
}

class BlackoutDate {
  final String id;
  final String doctorId;
  final String date; // YYYY-MM-DD
  final String reason;
  final String? reasonBn;

  BlackoutDate({
    required this.id,
    required this.doctorId,
    required this.date,
    required this.reason,
    this.reasonBn,
  });
}

