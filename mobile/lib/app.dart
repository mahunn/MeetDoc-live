import 'package:flutter/material.dart';
import 'state/app_state.dart';
import 'state/app_state_provider.dart';
import 'core/theme/app_theme.dart';
import 'features/onboarding/welcome_screen.dart';

class MeetDocApp extends StatefulWidget {
  const MeetDocApp({super.key});

  @override
  State<MeetDocApp> createState() => _MeetDocAppState();
}

class _MeetDocAppState extends State<MeetDocApp> {
  late final AppState _state;

  @override
  void initState() {
    super.initState();
    _state = AppState();
  }

  @override
  void dispose() {
    _state.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppStateProvider(
      notifier: _state,
      child: ListenableBuilder(
        listenable: _state,
        builder: (context, _) {
          return MaterialApp(
            title: 'MeetDoc',
            debugShowCheckedModeBanner: false,
            theme: AppTheme.lightTheme,
            darkTheme: AppTheme.darkTheme,
            themeMode: _state.themeMode,
            home: const WelcomeScreen(),
          );
        },
      ),
    );
  }
}

