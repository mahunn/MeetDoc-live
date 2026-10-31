import 'package:flutter/material.dart';
import '../../state/app_state.dart';
import '../../core/theme/app_theme.dart';

class DemoClockDialog extends StatelessWidget {
  final AppState state;

  const DemoClockDialog({super.key, required this.state});

  @override
  Widget build(BuildContext context) {
    final clock = state.demoClock;
    final formattedTime =
        '${clock.year}-${clock.month.toString().padLeft(2, '0')}-${clock.day.toString().padLeft(2, '0')} ${clock.hour.toString().padLeft(2, '0')}:${clock.minute.toString().padLeft(2, '0')}';

    return AlertDialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      title: Row(
        children: const [
          Icon(Icons.access_time_filled_rounded, color: AppColors.primary),
          SizedBox(width: 8),
          Text('Demo Simulation Clock', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
        ],
      ),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'The Join Call action is enabled strictly from 10 minutes prior to scheduled start time until the session ends. Adjust the demo clock below to test:',
            style: TextStyle(fontSize: 13, color: AppColors.lightTextMuted),
          ),
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            decoration: BoxDecoration(
              color: AppColors.primary.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppColors.primary.withValues(alpha: 0.3)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Active Clock:', style: TextStyle(fontWeight: FontWeight.w600)),
                Text(
                  formattedTime,
                  style: const TextStyle(fontWeight: FontWeight.bold, color: AppColors.primary, fontSize: 15),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              OutlinedButton.icon(
                icon: const Icon(Icons.bolt, size: 16),
                label: const Text('Match Tomorrow 10:00 AM'),
                onPressed: () {
                  final tomorrow = DateTime.now().add(const Duration(days: 1));
                  state.setDemoClock(DateTime(tomorrow.year, tomorrow.month, tomorrow.day, 10, 0));
                  Navigator.pop(context);
                },
              ),
              OutlinedButton(
                child: const Text('+15 Mins'),
                onPressed: () {
                  state.setDemoClock(clock.add(const Duration(minutes: 15)));
                  Navigator.pop(context);
                },
              ),
              OutlinedButton(
                child: const Text('+1 Hour'),
                onPressed: () {
                  state.setDemoClock(clock.add(const Duration(hours: 1)));
                  Navigator.pop(context);
                },
              ),
              OutlinedButton(
                child: const Text('Reset to Real Time'),
                onPressed: () {
                  state.setDemoClock(DateTime.now());
                  Navigator.pop(context);
                },
              ),
            ],
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Close'),
        ),
      ],
    );
  }
}
