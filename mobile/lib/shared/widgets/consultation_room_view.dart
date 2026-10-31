import 'dart:async';
import 'package:flutter/material.dart';
import '../../models/models.dart';
import '../../core/theme/app_theme.dart';

class ConsultationRoomView extends StatefulWidget {
  final Appointment appointment;
  final String role; // 'patient' | 'doctor'

  const ConsultationRoomView({
    super.key,
    required this.appointment,
    required this.role,
  });

  @override
  State<ConsultationRoomView> createState() => _ConsultationRoomViewState();
}

class _ConsultationRoomViewState extends State<ConsultationRoomView> {
  bool _isMuted = false;
  bool _isVideoOff = false;
  int _callSeconds = 0;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (mounted) setState(() => _callSeconds++);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  String _formatTimer() {
    final m = (_callSeconds ~/ 60).toString().padLeft(2, '0');
    final s = (_callSeconds % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    final isPatient = widget.role == 'patient';
    final otherName = isPatient ? widget.appointment.doctorName : widget.appointment.patientName;
    final otherTitle = isPatient ? widget.appointment.doctorSpecialty : 'Patient (Anisur Rahman)';

    return Scaffold(
      backgroundColor: const Color(0xFF0F172A),
      body: SafeArea(
        child: Stack(
          children: [
            // Remote Video Surface
            Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    width: 120,
                    height: 120,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: AppColors.brandGradient,
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.primary.withValues(alpha: 0.4),
                          blurRadius: 30,
                          spreadRadius: 10,
                        ),
                      ],
                    ),
                    child: Center(
                      child: Text(
                        otherName.isNotEmpty ? otherName[0] : 'U',
                        style: const TextStyle(fontSize: 48, color: Colors.white, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  Text(
                    otherName,
                    style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    otherTitle,
                    style: const TextStyle(color: AppColors.accentLight, fontSize: 13),
                  ),
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 8,
                          height: 8,
                          decoration: const BoxDecoration(
                            color: Colors.greenAccent,
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          'Live HD • ${_formatTimer()}',
                          style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // Top Status Bar
            Positioned(
              top: 16,
              left: 16,
              right: 16,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                    decoration: BoxDecoration(
                      color: Colors.black.withValues(alpha: 0.5),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.lock_rounded, size: 14, color: Colors.greenAccent),
                        const SizedBox(width: 6),
                        Text(
                          'E2EE • ${widget.appointment.meetingRoomId}',
                          style: const TextStyle(color: Colors.white70, fontSize: 11),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.fullscreen, color: Colors.white),
                    onPressed: () {},
                  ),
                ],
              ),
            ),

            // Local PiP Window (Bottom Right)
            Positioned(
              bottom: 120,
              right: 20,
              child: Container(
                width: 100,
                height: 140,
                decoration: BoxDecoration(
                  color: const Color(0xFF1E293B),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.white.withValues(alpha: 0.3), width: 1.5),
                  boxShadow: const [
                    BoxShadow(color: Colors.black45, blurRadius: 10, offset: Offset(0, 4)),
                  ],
                ),
                child: Center(
                  child: _isVideoOff
                      ? const Icon(Icons.videocam_off, color: Colors.white54, size: 30)
                      : Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: const [
                            Icon(Icons.person, color: Colors.white70, size: 32),
                            SizedBox(height: 4),
                            Text('You (Self)', style: TextStyle(color: Colors.white70, fontSize: 10)),
                          ],
                        ),
                ),
              ),
            ),

            // Bottom In-Call Control Bar
            Positioned(
              bottom: 30,
              left: 20,
              right: 20,
              child: Container(
                padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 20),
                decoration: BoxDecoration(
                  color: const Color(0xFF1E293B).withValues(alpha: 0.95),
                  borderRadius: BorderRadius.circular(30),
                  boxShadow: const [
                    BoxShadow(color: Colors.black54, blurRadius: 15, offset: Offset(0, 5)),
                  ],
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    // Mic toggle
                    IconButton(
                      icon: Icon(_isMuted ? Icons.mic_off : Icons.mic),
                      color: _isMuted ? Colors.redAccent : Colors.white,
                      style: IconButton.styleFrom(
                        backgroundColor: _isMuted ? Colors.red.withValues(alpha: 0.2) : Colors.white12,
                      ),
                      onPressed: () => setState(() => _isMuted = !_isMuted),
                    ),

                    // Camera toggle
                    IconButton(
                      icon: Icon(_isVideoOff ? Icons.videocam_off : Icons.videocam),
                      color: _isVideoOff ? Colors.redAccent : Colors.white,
                      style: IconButton.styleFrom(
                        backgroundColor: _isVideoOff ? Colors.red.withValues(alpha: 0.2) : Colors.white12,
                      ),
                      onPressed: () => setState(() => _isVideoOff = !_isVideoOff),
                    ),

                    // Leave Call button
                    IconButton(
                      icon: const Icon(Icons.call_end, color: Colors.white),
                      style: IconButton.styleFrom(
                        backgroundColor: Colors.red,
                        padding: const EdgeInsets.all(14),
                      ),
                      onPressed: () {
                        Navigator.pop(context);
                      },
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

