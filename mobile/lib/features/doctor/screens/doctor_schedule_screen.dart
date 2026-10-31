import 'package:flutter/material.dart';
import '../../../models/models.dart';
import '../../../state/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/localization/app_translations.dart';

class DoctorScheduleScreen extends StatefulWidget {
  final AppState state;

  const DoctorScheduleScreen({super.key, required this.state});

  @override
  State<DoctorScheduleScreen> createState() => _DoctorScheduleScreenState();
}

class _DoctorScheduleScreenState extends State<DoctorScheduleScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  late List<DoctorScheduleDay> _schedule;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    final docId = widget.state.currentDoctor.id;
    _schedule = widget.state.getScheduleForDoctor(docId).map((s) => DoctorScheduleDay(
          day: s.day,
          isAvailable: s.isAvailable,
          startTime: s.startTime,
          endTime: s.endTime,
          slotDurationMinutes: s.slotDurationMinutes,
        )).toList();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _saveSchedule() {
    widget.state.updateDoctorSchedule(widget.state.currentDoctor.id, _schedule);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Weekly availability updated successfully!'),
        backgroundColor: AppColors.success,
      ),
    );
  }

  void _showAddBlackoutModal() {
    final reasonController = TextEditingController();
    DateTime pickedDate = DateTime.now().add(const Duration(days: 4));

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => Container(
          padding: EdgeInsets.only(
            left: 20,
            right: 20,
            top: 20,
            bottom: MediaQuery.of(context).viewInsets.bottom + 20,
          ),
          decoration: BoxDecoration(
            color: Theme.of(context).cardTheme.color,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Add Blackout / Leave Date', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
              const SizedBox(height: 6),
              const Text('Block patient slot bookings for emergency leaves or conferences.', style: TextStyle(fontSize: 12, color: AppColors.lightTextMuted)),
              const SizedBox(height: 14),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Selected Date: ${pickedDate.year}-${pickedDate.month.toString().padLeft(2, '0')}-${pickedDate.day.toString().padLeft(2, '0')}',
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                  ),
                  TextButton.icon(
                    icon: const Icon(Icons.edit_calendar, size: 16),
                    label: const Text('Change'),
                    onPressed: () async {
                      final d = await showDatePicker(
                        context: context,
                        initialDate: pickedDate,
                        firstDate: DateTime.now().add(const Duration(days: 1)),
                        lastDate: DateTime.now().add(const Duration(days: 30)),
                      );
                      if (d != null) {
                        setModalState(() => pickedDate = d);
                      }
                    },
                  ),
                ],
              ),
              const SizedBox(height: 10),
              TextField(
                controller: reasonController,
                decoration: const InputDecoration(labelText: 'Reason for Leave (e.g. CME Seminar)'),
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                height: 48,
                child: FilledButton(
                  onPressed: () {
                    final dateStr =
                        '${pickedDate.year}-${pickedDate.month.toString().padLeft(2, '0')}-${pickedDate.day.toString().padLeft(2, '0')}';
                    final reason = reasonController.text.trim().isNotEmpty
                        ? reasonController.text.trim()
                        : 'Doctor Personal Leave';

                    widget.state.addBlackoutDate(
                      widget.state.currentDoctor.id,
                      dateStr,
                      reason,
                      reason,
                    );
                    Navigator.pop(ctx);
                    setState(() {});
                  },
                  child: const Text('Block Date & Save'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final lang = widget.state.language;
    final doctorId = widget.state.currentDoctor.id;
    final blackoutList = widget.state.blackoutDates.where((b) => b.doctorId == doctorId).toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(AppTranslations.get('availabilityEditor', lang)),
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.primary,
          indicatorColor: AppColors.primary,
          tabs: [
            Tab(text: lang == 'bn' ? 'সাপ্তাহিক রুটিন' : 'Weekly Routine'),
            Tab(text: '${AppTranslations.get('blackoutDates', lang)} (${blackoutList.length})'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          // Tab 1: Weekly availability editor
          SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                ..._schedule.map((daySched) => Container(
                      margin: const EdgeInsets.only(bottom: 10),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Theme.of(context).cardTheme.color,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppColors.lightBorder),
                      ),
                      child: Row(
                        children: [
                          Switch(
                            value: daySched.isAvailable,
                            onChanged: (val) {
                              setState(() => daySched.isAvailable = val);
                            },
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  daySched.day,
                                  style: TextStyle(
                                    fontWeight: FontWeight.bold,
                                    fontSize: 14,
                                    color: daySched.isAvailable ? AppColors.lightTextTitle : AppColors.lightTextMuted,
                                  ),
                                ),
                                Text(
                                  daySched.isAvailable
                                      ? '${daySched.startTime} - ${daySched.endTime} (${daySched.slotDurationMinutes}m slots)'
                                      : (lang == 'bn' ? 'বন্ধ / ছুটি' : 'Closed / Off'),
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: daySched.isAvailable ? AppColors.primary : AppColors.lightTextMuted,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          if (daySched.isAvailable)
                            IconButton(
                              icon: const Icon(Icons.edit_rounded, size: 18, color: AppColors.primary),
                              onPressed: () {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(content: Text('Standard practice hours: 07:00 to 22:00 (30m increments).')),
                                );
                              },
                            ),
                        ],
                      ),
                    )),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: FilledButton(
                    onPressed: _saveSchedule,
                    child: Text(AppTranslations.get('save', lang)),
                  ),
                ),
              ],
            ),
          ),

          // Tab 2: Blackout Dates
          SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      AppTranslations.get('blackoutDates', lang),
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                    ),
                    FilledButton.tonalIcon(
                      icon: const Icon(Icons.add, size: 16),
                      label: Text(AppTranslations.get('addLeave', lang)),
                      onPressed: _showAddBlackoutModal,
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                if (blackoutList.isEmpty)
                  const Center(
                    child: Padding(
                      padding: EdgeInsets.all(32),
                      child: Text('No blackout dates configured.', style: TextStyle(color: AppColors.lightTextMuted)),
                    ),
                  )
                else
                  ...blackoutList.map((b) => Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.amber.withValues(alpha: 0.08),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: Colors.amber.withValues(alpha: 0.3)),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.event_busy_rounded, color: Colors.amber, size: 22),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(b.date, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                                  Text(
                                    lang == 'bn' ? (b.reasonBn ?? b.reason) : b.reason,
                                    style: const TextStyle(fontSize: 12, color: AppColors.lightTextBody),
                                  ),
                                ],
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.delete_outline_rounded, color: Colors.red),
                              onPressed: () {
                                widget.state.removeBlackoutDate(b.id);
                                setState(() {});
                              },
                            ),
                          ],
                        ),
                      )),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
