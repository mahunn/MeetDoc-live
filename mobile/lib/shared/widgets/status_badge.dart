import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/localization/app_translations.dart';

class StatusBadge extends StatelessWidget {
  final String status;
  final String language;

  const StatusBadge({
    super.key,
    required this.status,
    this.language = 'en',
  });

  @override
  Widget build(BuildContext context) {
    Color bg;
    Color fg;
    final normalized = status.toUpperCase();

    switch (normalized) {
      case 'UPCOMING':
      case 'IN_PROGRESS':
        bg = const Color(0xFFE0F2FE);
        fg = const Color(0xFF0369A1);
        break;
      case 'COMPLETED':
      case 'PAID':
      case 'ACTIVE':
      case 'VERIFIED':
        bg = const Color(0xFFDCFCE7);
        fg = const Color(0xFF15803D);
        break;
      case 'CANCELLED':
      case 'SUSPENDED':
      case 'REFUNDED':
        bg = const Color(0xFFFEE2E2);
        fg = const Color(0xFFB91C1C);
        break;
      case 'RESCHEDULED':
      case 'PENDING':
        bg = const Color(0xFFFEF3C7);
        fg = const Color(0xFFB45309);
        break;
      case 'NO_SHOW':
        bg = const Color(0xFFF3E8FF);
        fg = const Color(0xFF6B21A8);
        break;
      default:
        bg = AppColors.lightCardAlt;
        fg = AppColors.lightTextMuted;
    }

    final label = AppTranslations.get('status_$normalized', language);

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 6,
            height: 6,
            decoration: BoxDecoration(
              color: fg,
              shape: BoxShape.circle,
            ),
          ),
          const SizedBox(width: 6),
          Text(
            label,
            style: TextStyle(
              color: fg,
              fontSize: 12,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}

