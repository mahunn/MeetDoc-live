import 'package:flutter/material.dart';
import '../models/models.dart';
import '../data/mock_data.dart';

class AppState extends ChangeNotifier {
  String _currentRole = 'patient'; // 'patient' | 'doctor' | 'admin'
  String _language = 'en'; // 'en' | 'bn'
  ThemeMode _themeMode = ThemeMode.light;

  // Demo Clock for 10-minute Join Call testing
  // Default simulated clock matches the first upcoming appointment (Tomorrow 10:00 AM)
  late DateTime _demoClock;

  late PatientProfile _currentPatient;
  late Doctor _currentDoctor;

  List<Doctor> _doctors = [];
  List<PatientProfile> _patients = [];
  List<Appointment> _appointments = [];
  final Map<String, List<DoctorScheduleDay>> _doctorSchedules = {};
  List<BlackoutDate> _blackoutDates = [];
  List<Transaction> _transactions = [];
  List<NotificationItem> _notifications = [];
  List<ReviewItem> _reviews = [];
  List<DisputeItem> _disputes = [];
  List<AuditSession> _auditSessions = [];
  List<MedicalRecordItem> _medicalRecords = [];

  AppState() {
    _initData();
  }

  void _initData() {
    final tomorrow = DateTime.now().add(const Duration(days: 1));
    _demoClock = DateTime(tomorrow.year, tomorrow.month, tomorrow.day, 10, 0);

    _doctors = List.from(initialDoctors);
    _patients = List.from(initialPatients);
    _appointments = List.from(initialAppointments);
    _blackoutDates = List.from(initialBlackoutDates);
    _transactions = List.from(initialTransactions);
    _notifications = List.from(initialNotifications);
    _reviews = List.from(initialReviews);
    _disputes = List.from(initialDisputes);
    _auditSessions = List.from(initialAuditSessions);
    _medicalRecords = List.from(initialMedicalRecords);

    _currentPatient = _patients.first;
    _currentDoctor = _doctors.first;

    for (final doc in _doctors) {
      _doctorSchedules[doc.id] = defaultSchedule
          .map((s) => DoctorScheduleDay(
                day: s.day,
                isAvailable: s.isAvailable,
                startTime: s.startTime,
                endTime: s.endTime,
                slotDurationMinutes: s.slotDurationMinutes,
              ))
          .toList();
    }
  }

  // Getters
  String get currentRole => _currentRole;
  String get language => _language;
  ThemeMode get themeMode => _themeMode;
  DateTime get demoClock => _demoClock;
  PatientProfile get currentPatient => _currentPatient;
  Doctor get currentDoctor => _currentDoctor;

  List<Doctor> get doctors => _doctors;
  List<PatientProfile> get patients => _patients;
  List<Appointment> get appointments => _appointments;
  List<BlackoutDate> get blackoutDates => _blackoutDates;
  List<Transaction> get transactions => _transactions;
  List<NotificationItem> get notifications => _notifications;
  List<ReviewItem> get reviews => _reviews;
  List<DisputeItem> get disputes => _disputes;
  List<AuditSession> get auditSessions => _auditSessions;
  List<MedicalRecordItem> get medicalRecords => _medicalRecords;

  int get unreadNotificationCount =>
      _notifications.where((n) => n.recipientRole == _currentRole && !n.read).length;

  // Settings & Toggles
  void setRole(String role) {
    _currentRole = role;
    notifyListeners();
  }

  void toggleLanguage() {
    _language = _language == 'en' ? 'bn' : 'en';
    notifyListeners();
  }

  void setLanguage(String lang) {
    _language = lang;
    notifyListeners();
  }

  void toggleTheme() {
    _themeMode = _themeMode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    notifyListeners();
  }

  void setDemoClock(DateTime time) {
    _demoClock = time;
    notifyListeners();
  }

  void resetAllData() {
    _initData();
    notifyListeners();
  }

  // Helper translations lookup
  String t(String key) {
    // Basic lookup from app_translations
    return key;
  }

  // Doctor Availability Helpers
  List<DoctorScheduleDay> getScheduleForDoctor(String doctorId) {
    return _doctorSchedules[doctorId] ?? defaultSchedule;
  }

  bool isDateBlackedOut(String doctorId, String date) {
    return _blackoutDates.any((b) => b.doctorId == doctorId && b.date == date);
  }

  List<String> getAvailableSlots(String doctorId, String date) {
    if (isDateBlackedOut(doctorId, date)) return [];

    final parsedDate = DateTime.tryParse(date);
    if (parsedDate == null) return [];

    const weekdays = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday'
    ];
    final dayName = weekdays[parsedDate.weekday - 1];
    final schedules = getScheduleForDoctor(doctorId);
    final daySched = schedules.firstWhere(
      (s) => s.day == dayName,
      orElse: () => DoctorScheduleDay(day: dayName, isAvailable: true),
    );

    if (!daySched.isAvailable) return [];

    final bookedSlots = _appointments
        .where((a) =>
            a.doctorId == doctorId &&
            a.date == date &&
            a.status != 'CANCELLED' &&
            a.status != 'RESCHEDULED')
        .map((a) => a.time)
        .toSet();

    final List<String> slots = [];
    final startHour = int.parse(daySched.startTime.split(':')[0]);
    final endHour = int.parse(daySched.endTime.split(':')[0]);

    for (int h = startHour; h < endHour; h++) {
      for (int m = 0; m < 60; m += daySched.slotDurationMinutes) {
        final slotStr =
            '${h.toString().padLeft(2, '0')}:${m.toString().padLeft(2, '0')}';
        if (!bookedSlots.contains(slotStr)) {
          slots.add(slotStr);
        }
      }
    }
    return slots;
  }

  // 1. Book Appointment
  bool bookAppointment({
    required Doctor doctor,
    required String date,
    required String time,
    required String paymentMethod,
    required String reasonForVisit,
  }) {
    final fee = doctor.consultationFee;
    final doctorShare = (fee * 0.75).round();
    final platformFee = fee - doctorShare;

    final aptId = 'APT-${DateTime.now().millisecondsSinceEpoch % 10000}';
    final txnId = 'TXN-${DateTime.now().millisecondsSinceEpoch % 10000}';

    final newApt = Appointment(
      id: aptId,
      patientId: _currentPatient.id,
      patientName: _currentPatient.name,
      patientNameBn: _currentPatient.nameBn,
      patientPhone: _currentPatient.phone,
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorNameBn: doctor.nameBn,
      doctorSpecialty: doctor.specialty,
      doctorSpecialtyBn: doctor.specialtyBn,
      date: date,
      time: time,
      durationMinutes: 30,
      consultationFee: fee,
      doctorShare: doctorShare,
      platformFee: platformFee,
      status: 'UPCOMING',
      paymentStatus: 'PAID',
      reasonForVisit: reasonForVisit.isNotEmpty
          ? reasonForVisit
          : 'Tele-consultation session',
      createdAt: DateTime.now().toString().substring(0, 16),
      meetingRoomId: 'meetdoc-room-$aptId-live',
    );

    final newTxn = Transaction(
      id: txnId,
      appointmentId: aptId,
      patientId: _currentPatient.id,
      patientName: _currentPatient.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      totalAmount: fee,
      doctorShare: doctorShare,
      platformFee: platformFee,
      paymentMethod: paymentMethod,
      status: 'PAID',
      date: DateTime.now().toString().substring(0, 16),
    );

    final patientNotif = NotificationItem(
      id: 'notif-${DateTime.now().millisecondsSinceEpoch}',
      recipientRole: 'patient',
      recipientId: _currentPatient.id,
      title: 'Booking Confirmed: ${doctor.name}',
      titleBn: 'বুকিং নিশ্চিত হয়েছে: ${doctor.nameBn}',
      message: 'Appointment on $date at $time confirmed. Payment of ৳$fee received via $paymentMethod.',
      messageBn: '$date তারিখে $time এর অ্যাপয়েন্টমেন্ট নিশ্চিত হয়েছে। $paymentMethod মাধ্যমে ৳$fee পরিশোধিত হয়েছে।',
      timestamp: 'Just now',
      category: 'appointment',
    );

    final doctorNotif = NotificationItem(
      id: 'notif-${DateTime.now().millisecondsSinceEpoch + 1}',
      recipientRole: 'doctor',
      recipientId: doctor.id,
      title: 'New Booking: ${_currentPatient.name}',
      titleBn: 'নতুন বুকিং: ${_currentPatient.nameBn}',
      message: 'New consultation booked on $date at $time.',
      messageBn: '$date তারিখে $time এ নতুন বুকিং নিবন্ধিত হয়েছে।',
      timestamp: 'Just now',
      category: 'appointment',
    );

    _appointments.insert(0, newApt);
    _transactions.insert(0, newTxn);
    _notifications.insert(0, patientNotif);
    _notifications.insert(0, doctorNotif);
    notifyListeners();
    return true;
  }

  // 2. Reschedule Appointment (>= 1 day before, ৳300 fee)
  bool rescheduleAppointment({
    required String appointmentId,
    required String newDate,
    required String newTime,
  }) {
    final idx = _appointments.indexWhere((a) => a.id == appointmentId);
    if (idx == -1) return false;

    final apt = _appointments[idx];
    apt.date = newDate;
    apt.time = newTime;
    apt.reschedulingFee = 300;
    apt.status = 'UPCOMING';

    final txnId = 'TXN-${DateTime.now().millisecondsSinceEpoch % 10000}';
    final reschedTxn = Transaction(
      id: txnId,
      appointmentId: apt.id,
      patientId: apt.patientId,
      patientName: apt.patientName,
      doctorId: apt.doctorId,
      doctorName: apt.doctorName,
      totalAmount: 300,
      doctorShare: 150,
      platformFee: 150,
      paymentMethod: 'bKash (Reschedule Fee)',
      status: 'PAID',
      date: DateTime.now().toString().substring(0, 16),
    );

    final notif = NotificationItem(
      id: 'notif-${DateTime.now().millisecondsSinceEpoch}',
      recipientRole: 'patient',
      recipientId: apt.patientId,
      title: 'Appointment Rescheduled',
      titleBn: 'অ্যাপয়েন্টমেন্ট পুনর্নির্ধারিত হয়েছে',
      message: 'Appointment ${apt.id} rescheduled to $newDate at $newTime (Reschedule fee ৳300 charged).',
      messageBn: 'অ্যাপয়েন্টমেন্ট ${apt.id} পুনর্নির্ধারণ করা হয়েছে: $newDate, $newTime (পুনর্নির্ধারণ ফি ৳৩০০ প্রযোজ্য)।',
      timestamp: 'Just now',
      category: 'reschedule',
    );

    _transactions.insert(0, reschedTxn);
    _notifications.insert(0, notif);
    notifyListeners();
    return true;
  }

  // 3. Cancel Appointment (>= 24h: 80% refund vs <24h: forfeit)
  bool cancelAppointment(String appointmentId, String reason, bool isOver24h) {
    final idx = _appointments.indexWhere((a) => a.id == appointmentId);
    if (idx == -1) return false;

    final apt = _appointments[idx];
    apt.status = 'CANCELLED';
    apt.cancelledAt = DateTime.now().toString().substring(0, 16);
    apt.cancellationReason = reason;

    if (isOver24h) {
      apt.paymentStatus = 'REFUNDED';
      final refundAmount = (apt.consultationFee * 0.80).round();
      final refundTxn = Transaction(
        id: 'TXN-REF-${DateTime.now().millisecondsSinceEpoch % 10000}',
        appointmentId: apt.id,
        patientId: apt.patientId,
        patientName: apt.patientName,
        doctorId: apt.doctorId,
        doctorName: apt.doctorName,
        totalAmount: refundAmount,
        doctorShare: 0,
        platformFee: 0,
        paymentMethod: 'bKash / Escrow Refund',
        status: 'REFUNDED',
        date: DateTime.now().toString().substring(0, 16),
        refundReason: reason,
        refundedAt: DateTime.now().toString().substring(0, 16),
      );
      _transactions.insert(0, refundTxn);
    }

    final notif = NotificationItem(
      id: 'notif-${DateTime.now().millisecondsSinceEpoch}',
      recipientRole: 'patient',
      recipientId: apt.patientId,
      title: 'Appointment Cancelled',
      titleBn: 'অ্যাপয়েন্টমেন্ট বাতিল করা হয়েছে',
      message: isOver24h
          ? 'Cancelled >24 hours prior. 80% refund (৳${(apt.consultationFee * 0.8).round()}) authorized.'
          : 'Cancelled <24 hours prior. As per policy, the fee was forfeited.',
      messageBn: isOver24h
          ? '২৪ ঘণ্টার বেশি পূর্বে বাতিল করা হয়েছে। ৮০% রিফান্ড অনুমোদিত হয়েছে।'
          : '২৪ ঘণ্টার কম সময়ে বাতিল করায় ফি রিফান্ডযোগ্য নয়।',
      timestamp: 'Just now',
      category: 'cancellation',
    );

    _notifications.insert(0, notif);
    notifyListeners();
    return true;
  }

  // 4. Doctor Delay / Schedule Push (+15, +30, +60 mins)
  void doctorDelayAppointments({
    required List<String> appointmentIds,
    required int delayMinutes,
    required String reason,
  }) {
    for (final id in appointmentIds) {
      final idx = _appointments.indexWhere((a) => a.id == id);
      if (idx == -1) continue;

      final apt = _appointments[idx];
      final parts = apt.time.split(':');
      int h = int.parse(parts[0]);
      int m = int.parse(parts[1]) + delayMinutes;
      while (m >= 60) {
        h += 1;
        m -= 60;
      }
      final newTime =
          '${h.toString().padLeft(2, '0')}:${m.toString().padLeft(2, '0')}';

      apt.time = newTime;
      apt.isDelayed = true;
      apt.delayMinutes = (apt.delayMinutes) + delayMinutes;
      apt.delayReason = reason;

      final notif = NotificationItem(
        id: 'notif-${DateTime.now().millisecondsSinceEpoch}',
        recipientRole: 'patient',
        recipientId: apt.patientId,
        title: 'Schedule Notice: Delay of $delayMinutes mins',
        titleBn: 'শিডিউল বিজ্ঞপ্তি: $delayMinutes মিনিট বিলম্ব',
        message: 'Dr. ${apt.doctorName} pushed appointment ${apt.id} by +$delayMinutes mins ($reason). New time: $newTime.',
        messageBn: 'ডা. ${apt.doctorNameBn} অ্যাপয়েন্টমেন্টটি $delayMinutes মিনিট পিছিয়েছেন। নতুন সময়: $newTime।',
        timestamp: 'Just now',
        category: 'reschedule',
      );
      _notifications.insert(0, notif);
    }
    notifyListeners();
  }

  // 5. Complete Consultation & Save Clinical SOAP Notes
  void completeConsultation({
    required String appointmentId,
    required String notes,
    required DigitalPrescription prescription,
  }) {
    final idx = _appointments.indexWhere((a) => a.id == appointmentId);
    if (idx != -1) {
      final apt = _appointments[idx];
      apt.status = 'COMPLETED';
      apt.notes = notes;
      apt.prescription = prescription;

      // Add to patient medical records
      final newRec = MedicalRecordItem(
        id: 'REC-${DateTime.now().millisecondsSinceEpoch % 1000}',
        patientId: apt.patientId,
        title: 'E-Prescription - Dr. ${apt.doctorName}',
        titleBn: 'ই-প্রেসক্রিপশন - ডা. ${apt.doctorNameBn}',
        type: 'Prescription',
        doctorName: apt.doctorName,
        date: DateTime.now().toString().substring(0, 10),
        fileName: 'prescription_${apt.id.toLowerCase()}.pdf',
        fileSize: '380 KB',
        interpretation: RecordInterpretation(
          summary: prescription.diagnosis,
          summaryBn: 'ক্লিনিক্যাল ডায়াগনোসিস: ${prescription.diagnosis}',
          findings: [
            prescription.advice,
            if (prescription.followUpDate != null)
              'Follow-up on: ${prescription.followUpDate}',
          ],
          findingsBn: [
            prescription.advice,
            if (prescription.followUpDate != null)
              'পুনর্বার পরামর্শ: ${prescription.followUpDate}',
          ],
          medicines: prescription.medicines
              .map((m) => {
                    'name': m.name,
                    'dosage': m.dosage,
                    'frequency': m.frequency,
                    'instructions': m.instructions,
                  })
              .toList(),
        ),
      );
      _medicalRecords.insert(0, newRec);

      final notif = NotificationItem(
        id: 'notif-${DateTime.now().millisecondsSinceEpoch}',
        recipientRole: 'patient',
        recipientId: apt.patientId,
        title: 'Consultation Completed & Prescription Saved',
        titleBn: 'কনসালটেশন সম্পন্ন ও প্রেসক্রিপশন সংরক্ষিত',
        message: 'Your visit with Dr. ${apt.doctorName} is complete. Digital prescription is available in Medical Records.',
        messageBn: 'ডা. ${apt.doctorNameBn} এর সাথে আপনার ভিজিট সম্পন্ন হয়েছে। প্রেসক্রিপশন সংরক্ষিত হয়েছে।',
        timestamp: 'Just now',
        category: 'appointment',
      );
      _notifications.insert(0, notif);
      notifyListeners();
    }
  }

  // 6. Schedule & Blackout Management
  void updateDoctorSchedule(String doctorId, List<DoctorScheduleDay> schedule) {
    _doctorSchedules[doctorId] = schedule;
    notifyListeners();
  }

  void addBlackoutDate(String doctorId, String date, String reason, String? reasonBn) {
    _blackoutDates.add(BlackoutDate(
      id: 'blk-${DateTime.now().millisecondsSinceEpoch % 1000}',
      doctorId: doctorId,
      date: date,
      reason: reason,
      reasonBn: reasonBn,
    ));
    notifyListeners();
  }

  void removeBlackoutDate(String id) {
    _blackoutDates.removeWhere((b) => b.id == id);
    notifyListeners();
  }

  // 7. Admin Doctor Controls
  void toggleDoctorVerification(String doctorId) {
    final idx = _doctors.indexWhere((d) => d.id == doctorId);
    if (idx != -1) {
      _doctors[idx].isVerified = !_doctors[idx].isVerified;
      notifyListeners();
    }
  }

  void toggleDoctorStatus(String doctorId) {
    final idx = _doctors.indexWhere((d) => d.id == doctorId);
    if (idx != -1) {
      _doctors[idx].status =
          _doctors[idx].status == 'active' ? 'inactive' : 'active';
      notifyListeners();
    }
  }

  void addDoctor(Doctor doctor) {
    _doctors.add(doctor);
    _doctorSchedules[doctor.id] = defaultSchedule;
    notifyListeners();
  }

  void updateDoctor(Doctor doctor) {
    final idx = _doctors.indexWhere((d) => d.id == doctor.id);
    if (idx != -1) {
      _doctors[idx] = doctor;
      notifyListeners();
    }
  }

  // 8. Admin Patient Controls
  void togglePatientStatus(String patientId) {
    final idx = _patients.indexWhere((p) => p.id == patientId);
    if (idx != -1) {
      _patients[idx].status =
          _patients[idx].status == 'active' ? 'suspended' : 'active';
      notifyListeners();
    }
  }

  // 9. Admin Refund Authorization
  void authorizeRefund(String transactionId, String reason) {
    final idx = _transactions.indexWhere((t) => t.id == transactionId);
    if (idx != -1) {
      _transactions[idx].status = 'REFUNDED';
      _transactions[idx].refundReason = reason;
      _transactions[idx].refundedAt =
          DateTime.now().toString().substring(0, 16);

      final notif = NotificationItem(
        id: 'notif-${DateTime.now().millisecondsSinceEpoch}',
        recipientRole: 'patient',
        recipientId: _transactions[idx].patientId,
        title: 'Refund Approved: ৳${_transactions[idx].totalAmount}',
        titleBn: 'রিফান্ড অনুমোদিত: ৳${_transactions[idx].totalAmount}',
        message: 'Admin authorized refund for Txn $transactionId ($reason).',
        messageBn: 'এডমিন কর্তৃক ট্রানজেকশন $transactionId এর রিফান্ড অনুমোদিত হয়েছে ($reason)।',
        timestamp: 'Just now',
        category: 'refund',
      );
      _notifications.insert(0, notif);
      notifyListeners();
    }
  }

  // 10. Admin Review Moderation & Dispute Resolution
  void moderateReview(String reviewId, String status) {
    final idx = _reviews.indexWhere((r) => r.id == reviewId);
    if (idx != -1) {
      _reviews[idx].status = status;
      notifyListeners();
    }
  }

  void resolveDispute(String disputeId, String notes, bool grantRefund) {
    final idx = _disputes.indexWhere((d) => d.id == disputeId);
    if (idx != -1) {
      _disputes[idx].status = 'RESOLVED';
      _disputes[idx].resolutionNotes = notes;
      _disputes[idx].refundGranted = grantRefund;
      notifyListeners();
    }
  }

  // 11. Notification Actions
  void markNotificationRead(String id) {
    final idx = _notifications.indexWhere((n) => n.id == id);
    if (idx != -1) {
      _notifications[idx].read = true;
      notifyListeners();
    }
  }

  void markAllNotificationsRead() {
    for (final n in _notifications) {
      if (n.recipientRole == _currentRole) {
        n.read = true;
      }
    }
    notifyListeners();
  }

  // 12. Check if consultation Join button is active (10 minute window)
  bool canJoinCall(Appointment appointment) {
    if (appointment.status != 'UPCOMING' && appointment.status != 'IN_PROGRESS') {
      return false;
    }
    final aptDate = DateTime.tryParse(appointment.date);
    if (aptDate == null) return false;

    final parts = appointment.time.split(':');
    final aptTime = DateTime(
      aptDate.year,
      aptDate.month,
      aptDate.day,
      int.parse(parts[0]),
      int.parse(parts[1]),
    );

    // Join window: From 10 minutes BEFORE start time until duration minutes AFTER start time
    final windowStart = aptTime.subtract(const Duration(minutes: 10));
    final windowEnd =
        aptTime.add(Duration(minutes: appointment.durationMinutes));

    return _demoClock.isAfter(windowStart) && _demoClock.isBefore(windowEnd);
  }
}

