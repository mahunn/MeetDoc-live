import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/localization/app_translations.dart';
import '../../state/app_state_provider.dart';
import '../../shared/widgets/brand_logo.dart';
import '../auth/login_screen.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppStateProvider.of(context);
    final lang = state.language;

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header with Language & Theme toggles
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const BrandLogo(size: 38),
                  Row(
                    children: [
                      IconButton(
                        icon: Text(
                          lang == 'bn' ? 'ENG' : 'বাং',
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13),
                        ),
                        onPressed: () => state.toggleLanguage(),
                      ),
                      IconButton(
                        icon: Icon(
                          state.themeMode == ThemeMode.light
                              ? Icons.dark_mode_outlined
                              : Icons.light_mode_outlined,
                          size: 20,
                        ),
                        onPressed: () => state.toggleTheme(),
                      ),
                    ],
                  ),
                ],
              ),
              const Spacer(),

              // Hero Illustration & Headline
              Center(
                child: Container(
                  width: 140,
                  height: 140,
                  decoration: BoxDecoration(
                    gradient: AppColors.brandGradient,
                    borderRadius: BorderRadius.circular(40),
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.primary.withValues(alpha: 0.35),
                        blurRadius: 25,
                        offset: const Offset(0, 10),
                      ),
                    ],
                  ),
                  child: const Center(
                    child: Icon(
                      Icons.video_call_rounded,
                      size: 70,
                      color: Colors.white,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 32),

              Text(
                AppTranslations.get('welcome', lang),
                style: const TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.w800,
                  letterSpacing: -0.5,
                ),
              ),
              const SizedBox(height: 10),
              Text(
                AppTranslations.get('welcomeDesc', lang),
                style: const TextStyle(
                  fontSize: 14,
                  height: 1.5,
                  color: AppColors.lightTextMuted,
                ),
              ),
              const SizedBox(height: 24),

              // Feature Badges
              _buildFeatureRow(Icons.verified_user_rounded, lang == 'bn' ? 'বিএমডিসি নিবন্ধিত বিশেষজ্ঞ ডাক্তার' : '100% BMDC-Certified Specialists'),
              const SizedBox(height: 10),
              _buildFeatureRow(Icons.bolt_rounded, lang == 'bn' ? 'সহজ ৭ দিনের স্লট বুকিং ও বিকাশ পেমেন্ট' : '7-Day Slots & bKash / Nagad Checkout'),
              const SizedBox(height: 10),
              _buildFeatureRow(Icons.smart_toy_rounded, lang == 'bn' ? 'কিউরাএআই স্মার্ট উপসর্গ ট্রায়াজ' : 'CuraAI Preliminary Clinical Triage'),

              const Spacer(),

              // Primary Action: Open Login with Role Switcher
              SizedBox(
                width: double.infinity,
                height: 52,
                child: FilledButton(
                  onPressed: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(builder: (_) => const LoginScreen()),
                    );
                  },
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        AppTranslations.get('getStarted', lang),
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(width: 8),
                      const Icon(Icons.arrow_forward_rounded, size: 18),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildFeatureRow(IconData icon, String text) {
    return Row(
      children: [
        Container(
          padding: const EdgeInsets.all(6),
          decoration: BoxDecoration(
            color: AppColors.primary.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, size: 18, color: AppColors.primary),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Text(
            text,
            style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
          ),
        ),
      ],
    );
  }
}
