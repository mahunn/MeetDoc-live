import 'package:flutter/material.dart';
import '../../../state/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/localization/app_translations.dart';

class PatientNotificationsScreen extends StatelessWidget {
  final AppState state;

  const PatientNotificationsScreen({super.key, required this.state});

  @override
  Widget build(BuildContext context) {
    final lang = state.language;
    final notifs = state.notifications
        .where((n) => n.recipientRole == 'patient')
        .toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(AppTranslations.get('notifications', lang)),
        actions: [
          TextButton(
            onPressed: () => state.markAllNotificationsRead(),
            child: Text(lang == 'bn' ? 'সব পঠিত চিহ্নিত করুন' : 'Mark all read'),
          ),
        ],
      ),
      body: notifs.isEmpty
          ? Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.notifications_off_outlined, size: 48, color: AppColors.lightTextMuted),
                  const SizedBox(height: 10),
                  Text(
                    lang == 'bn' ? 'কোনো নতুন নোটিফিকেশন নেই' : 'No notifications',
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                  ),
                ],
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: notifs.length,
              separatorBuilder: (_, _) => const SizedBox(height: 10),
              itemBuilder: (context, idx) {
                final n = notifs[idx];
                return GestureDetector(
                  onTap: () => state.markNotificationRead(n.id),
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: n.read ? Theme.of(context).cardTheme.color : AppColors.primary.withValues(alpha: 0.08),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: n.read ? AppColors.lightBorder : AppColors.primary.withValues(alpha: 0.4),
                      ),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        CircleAvatar(
                          radius: 18,
                          backgroundColor: n.read ? AppColors.lightCardAlt : AppColors.primary.withValues(alpha: 0.2),
                          child: Icon(
                            n.category == 'refund'
                                ? Icons.currency_exchange
                                : (n.category == 'reschedule' ? Icons.update : Icons.notifications),
                            size: 18,
                            color: n.read ? AppColors.lightTextMuted : AppColors.primary,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                lang == 'bn' ? n.titleBn : n.title,
                                style: TextStyle(
                                  fontWeight: n.read ? FontWeight.w600 : FontWeight.bold,
                                  fontSize: 14,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                lang == 'bn' ? n.messageBn : n.message,
                                style: const TextStyle(fontSize: 12, color: AppColors.lightTextBody),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                n.timestamp,
                                style: const TextStyle(fontSize: 10, color: AppColors.lightTextMuted),
                              ),
                            ],
                          ),
                        ),
                        if (!n.read)
                          Container(
                            width: 8,
                            height: 8,
                            decoration: const BoxDecoration(
                              color: AppColors.primary,
                              shape: BoxShape.circle,
                            ),
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
