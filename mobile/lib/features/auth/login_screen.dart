import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/localization/app_translations.dart';
import '../../core/supabase/supabase_config.dart';
import '../../state/app_state_provider.dart';
import '../../shared/widgets/brand_logo.dart';
import '../patient/patient_shell.dart';
import '../doctor/doctor_shell.dart';
import '../admin/admin_shell.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  String _selectedRole = 'patient';
  bool _isLoading = false;

  Future<void> _handleLogin() async {
    setState(() => _isLoading = true);
    final state = AppStateProvider.of(context);

    final email = _selectedRole == 'patient'
        ? 'patient.demo@meetdoc.com.bd'
        : _selectedRole == 'doctor'
            ? 'doctor.demo@meetdoc.com.bd'
            : 'admin.demo@meetdoc.com.bd';
    const password = 'Demo@MeetDoc2026!';

    if (SupabaseConfig.isConfigured) {
      try {
        final res = await SupabaseConfig.client.auth.signInWithPassword(
          email: email,
          password: password,
        );
        if (res.user != null) {
          final profile = await SupabaseConfig.client
              .from('profiles')
              .select('role')
              .eq('id', res.user!.id)
              .maybeSingle();

          final role = (profile?['role'] as String?) ?? _selectedRole;
          state.setRole(role);
        } else {
          state.setRole(_selectedRole);
        }
      } catch (e) {
        debugPrint('[Supabase Auth] Notice: $e. Falling back to demo session.');
        state.setRole(_selectedRole);
      }
    } else {
      state.setRole(_selectedRole);
    }

    if (!mounted) return;
    setState(() => _isLoading = false);

    Widget target;
    if (_selectedRole == 'patient') {
      target = const PatientShell();
    } else if (_selectedRole == 'doctor') {
      target = const DoctorShell();
    } else {
      target = const AdminShell();
    }

    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => target),
      (route) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = AppStateProvider.of(context);
    final lang = state.language;

    return Scaffold(
      appBar: AppBar(
        title: const BrandLogo(size: 28),
        actions: [
          IconButton(
            icon: Text(
              lang == 'bn' ? 'ENG' : 'বাং',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            onPressed: () => state.toggleLanguage(),
          ),
          IconButton(
            icon: Icon(
              state.themeMode == ThemeMode.light
                  ? Icons.dark_mode_outlined
                  : Icons.light_mode_outlined,
            ),
            onPressed: () => state.toggleTheme(),
          ),
        ],
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                AppTranslations.get('login', lang),
                style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 6),
              Text(
                AppTranslations.get('selectRole', lang),
                style: const TextStyle(fontSize: 14, color: AppColors.lightTextMuted),
              ),
              const SizedBox(height: 24),

              // Role 1: Patient
              _buildRoleCard(
                role: 'patient',
                title: AppTranslations.get('patient', lang),
                subtitle: AppTranslations.get('patientDesc', lang),
                accountInfo: 'Demo: Anisur Rahman • pat-101',
                icon: Icons.person_rounded,
                color: AppColors.primary,
              ),
              const SizedBox(height: 12),

              // Role 2: Doctor
              _buildRoleCard(
                role: 'doctor',
                title: AppTranslations.get('doctor', lang),
                subtitle: AppTranslations.get('doctorDesc', lang),
                accountInfo: 'Demo: Dr. Rafiqul Islam • doc-001',
                icon: Icons.medical_services_rounded,
                color: AppColors.accent,
              ),
              const SizedBox(height: 12),

              // Role 3: Admin
              _buildRoleCard(
                role: 'admin',
                title: AppTranslations.get('admin', lang),
                subtitle: AppTranslations.get('adminDesc', lang),
                accountInfo: 'Demo: Chief Medical Administrator',
                icon: Icons.admin_panel_settings_rounded,
                color: const Color(0xFF6366F1),
              ),

              const Spacer(),

              // Instant Login Button
              SizedBox(
                width: double.infinity,
                height: 50,
                child: FilledButton(
                  onPressed: _handleLogin,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        '${AppTranslations.get('signInAs', lang)} ${_selectedRole.toUpperCase()}',
                        style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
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

  Widget _buildRoleCard({
    required String role,
    required String title,
    required String subtitle,
    required String accountInfo,
    required IconData icon,
    required Color color,
  }) {
    final isSelected = _selectedRole == role;

    return GestureDetector(
      onTap: () => setState(() => _selectedRole = role),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isSelected ? color.withValues(alpha: 0.08) : Theme.of(context).cardTheme.color,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isSelected ? color : AppColors.lightBorder,
            width: isSelected ? 2 : 1,
          ),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: color.withValues(alpha: 0.15),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  )
                ]
              : null,
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 26),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: const TextStyle(fontSize: 12, color: AppColors.lightTextMuted),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    accountInfo,
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: color,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              isSelected ? Icons.radio_button_checked : Icons.radio_button_off,
              color: isSelected ? color : Colors.grey,
              size: 22,
            ),
          ],
        ),
      ),
    );
  }
}
