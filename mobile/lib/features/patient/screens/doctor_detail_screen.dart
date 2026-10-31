import 'package:flutter/material.dart';
import '../../../models/models.dart';
import '../../../state/app_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/localization/app_translations.dart';
import '../../../shared/widgets/slot_picker_sheet.dart';

class DoctorDetailScreen extends StatelessWidget {
  final Doctor doctor;
  final AppState state;

  const DoctorDetailScreen({
    super.key,
    required this.doctor,
    required this.state,
  });

  @override
  Widget build(BuildContext context) {
    final lang = state.language;
    final reviews = state.reviews.where((r) => r.doctorId == doctor.id).toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(lang == 'bn' ? doctor.nameBn : doctor.name),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header Profile Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Theme.of(context).cardTheme.color,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: AppColors.lightBorder),
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 36,
                    backgroundColor: AppColors.primary,
                    child: Text(
                      doctor.name.substring(4, 5),
                      style: const TextStyle(fontSize: 28, color: Colors.white, fontWeight: FontWeight.bold),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Flexible(
                              child: Text(
                                lang == 'bn' ? doctor.nameBn : doctor.name,
                                style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
                              ),
                            ),
                            if (doctor.isVerified) ...[
                              const SizedBox(width: 4),
                              const Icon(Icons.verified, color: AppColors.primary, size: 18),
                            ],
                          ],
                        ),
                        const SizedBox(height: 2),
                        Text(
                          lang == 'bn' ? doctor.specialtyBn : doctor.specialty,
                          style: const TextStyle(fontSize: 13, color: AppColors.primary, fontWeight: FontWeight.w600),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          doctor.degrees,
                          style: const TextStyle(fontSize: 11, color: AppColors.lightTextMuted),
                        ),
                        const SizedBox(height: 6),
                        Row(
                          children: [
                            const Icon(Icons.star_rounded, color: Colors.amber, size: 16),
                            const SizedBox(width: 4),
                            Text('${doctor.rating} (${doctor.reviewCount} reviews)', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Key Stats Row (Experience, BMDC, Fee)
            Row(
              children: [
                _buildStatBox(
                  context,
                  title: AppTranslations.get('experience', lang),
                  value: '${doctor.experienceYears} Years',
                  icon: Icons.work_history_rounded,
                ),
                const SizedBox(width: 10),
                _buildStatBox(
                  context,
                  title: AppTranslations.get('bmdcReg', lang),
                  value: doctor.bmdcRegNumber,
                  icon: Icons.verified_user_rounded,
                ),
                const SizedBox(width: 10),
                _buildStatBox(
                  context,
                  title: AppTranslations.get('consultationFee', lang),
                  value: '৳${doctor.consultationFee}',
                  icon: Icons.payments_rounded,
                  highlight: true,
                ),
              ],
            ),
            const SizedBox(height: 20),

            // Hospital Affiliation
            Text(
              lang == 'bn' ? 'হাসপাতাল সংযুক্তি' : 'Hospital Affiliation',
              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.06),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  const Icon(Icons.local_hospital_rounded, color: AppColors.primary, size: 20),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      lang == 'bn' ? doctor.affiliationBn : doctor.affiliation,
                      style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // About / Biography
            Text(
              lang == 'bn' ? 'চিকিৎসক পরিচিতি' : 'About Doctor',
              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 6),
            Text(
              lang == 'bn' ? doctor.aboutBn : doctor.about,
              style: const TextStyle(fontSize: 13, height: 1.5, color: AppColors.lightTextBody),
            ),
            const SizedBox(height: 20),

            // Patient Reviews Section
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  lang == 'bn' ? 'রোগীদের রিভিউ ও মতামত' : 'Patient Reviews',
                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                ),
                Text(
                  '${reviews.length} total',
                  style: const TextStyle(fontSize: 12, color: AppColors.lightTextMuted),
                ),
              ],
            ),
            const SizedBox(height: 10),
            if (reviews.isEmpty)
              const Text('No verified patient reviews yet.', style: TextStyle(fontSize: 13, color: AppColors.lightTextMuted))
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: reviews.length,
                separatorBuilder: (_, _) => const SizedBox(height: 8),
                itemBuilder: (context, idx) {
                  final rev = reviews[idx];
                  return Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Theme.of(context).cardTheme.color,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.lightBorder),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(rev.patientName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                            Row(
                              children: [
                                const Icon(Icons.star, color: Colors.amber, size: 14),
                                const SizedBox(width: 2),
                                Text('${rev.rating}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                              ],
                            ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          lang == 'bn' ? (rev.commentBn ?? rev.comment) : rev.comment,
                          style: const TextStyle(fontSize: 12, color: AppColors.lightTextBody),
                        ),
                      ],
                    ),
                  );
                },
              ),
            const SizedBox(height: 80), // Padding for sticky bottom button
          ],
        ),
      ),
      bottomSheet: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Theme.of(context).cardTheme.color,
          border: const Border(top: BorderSide(color: AppColors.lightBorder)),
        ),
        child: SizedBox(
          width: double.infinity,
          height: 50,
          child: FilledButton.icon(
            icon: const Icon(Icons.calendar_month_rounded),
            label: Text(
              '${AppTranslations.get('book', lang)} • ৳${doctor.consultationFee}',
              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
            ),
            onPressed: () {
              showModalBottomSheet(
                context: context,
                isScrollControlled: true,
                backgroundColor: Colors.transparent,
                builder: (_) => SlotPickerSheet(
                  doctor: doctor,
                  state: state,
                  onBookingComplete: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(AppTranslations.get('bookingSuccessDesc', lang)),
                        backgroundColor: AppColors.success,
                      ),
                    );
                    Navigator.pop(context); // Return to directory
                  },
                ),
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _buildStatBox(BuildContext context, {required String title, required String value, required IconData icon, bool highlight = false}) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
        decoration: BoxDecoration(
          color: highlight ? AppColors.primary.withValues(alpha: 0.1) : Theme.of(context).cardTheme.color,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: highlight ? AppColors.primary : AppColors.lightBorder),
        ),
        child: Column(
          children: [
            Icon(icon, size: 20, color: highlight ? AppColors.primary : AppColors.lightTextMuted),
            const SizedBox(height: 6),
            Text(value, style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: highlight ? AppColors.primary : AppColors.lightTextTitle)),
            const SizedBox(height: 2),
            Text(title, style: const TextStyle(fontSize: 10, color: AppColors.lightTextMuted)),
          ],
        ),
      ),
    );
  }
}
