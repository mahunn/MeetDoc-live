import 'package:flutter/material.dart';
import '../../state/app_state_provider.dart';
import '../../core/localization/app_translations.dart';
import '../../shared/widgets/brand_logo.dart';
import 'screens/admin_dashboard_tab.dart';
import 'screens/admin_doctors_tab.dart';
import 'screens/admin_appointments_tab.dart';
import 'screens/admin_transactions_tab.dart';
import 'screens/admin_more_tab.dart';

class AdminShell extends StatefulWidget {
  const AdminShell({super.key});

  @override
  State<AdminShell> createState() => _AdminShellState();
}

class _AdminShellState extends State<AdminShell> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final state = AppStateProvider.of(context);
    final lang = state.language;

    final tabs = [
      AdminDashboardTab(state: state, onTabChange: (i) => setState(() => _currentIndex = i)),
      AdminDoctorsTab(state: state),
      AdminAppointmentsTab(state: state),
      AdminTransactionsTab(state: state),
      AdminMoreTab(state: state),
    ];

    final titles = [
      AppTranslations.get('overview', lang),
      lang == 'bn' ? 'ডাক্তার অনুমোদন' : 'Doctor Management',
      AppTranslations.get('appointments', lang),
      lang == 'bn' ? 'আর্থিক লেজার' : 'Financial Ledger',
      lang == 'bn' ? 'আরও মেনু' : 'Management Hub',
    ];

    return Scaffold(
      appBar: AppBar(
        title: _currentIndex == 0 ? const BrandLogo(size: 28) : Text(titles[_currentIndex]),
        actions: [
          // Language toggle
          TextButton(
            child: Text(
              lang == 'bn' ? 'ENG' : 'বাং',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            onPressed: () => state.toggleLanguage(),
          ),
          // Theme toggle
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
      body: IndexedStack(
        index: _currentIndex,
        children: tabs,
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.dashboard_outlined),
            selectedIcon: const Icon(Icons.dashboard_rounded),
            label: lang == 'bn' ? 'ওভারভিউ' : 'Overview',
          ),
          NavigationDestination(
            icon: const Icon(Icons.medical_services_outlined),
            selectedIcon: const Icon(Icons.medical_services_rounded),
            label: lang == 'bn' ? 'ডাক্তারগণ' : 'Doctors',
          ),
          NavigationDestination(
            icon: const Icon(Icons.calendar_today_outlined),
            selectedIcon: const Icon(Icons.calendar_month_rounded),
            label: AppTranslations.get('appointments', lang),
          ),
          NavigationDestination(
            icon: const Icon(Icons.account_balance_wallet_outlined),
            selectedIcon: const Icon(Icons.account_balance_wallet_rounded),
            label: lang == 'bn' ? 'লেনদেন' : 'Finance',
          ),
          NavigationDestination(
            icon: const Icon(Icons.more_horiz_rounded),
            selectedIcon: const Icon(Icons.menu_rounded),
            label: lang == 'bn' ? 'আরও' : 'More',
          ),
        ],
      ),
    );
  }
}

