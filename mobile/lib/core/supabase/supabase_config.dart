import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Central Supabase configuration for MeetDoc Mobile.
///
/// Values can be supplied at build/run time via `--dart-define`:
/// ```sh
/// flutter run --dart-define=SUPABASE_URL=https://<project-ref>.supabase.co --dart-define=SUPABASE_ANON_KEY=<anon-key>
/// ```
class SupabaseConfig {
  static const String url = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: 'https://meetdoc1-placeholder.supabase.co',
  );

  static const String anonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: 'placeholder-anon-key',
  );

  /// Feature flag for 1-click Demo Accounts during testing.
  /// Set to false (`--dart-define=ENABLE_DEMO_LOGIN=false`) before production release.
  static const bool enableDemoLogin = bool.fromEnvironment(
    'ENABLE_DEMO_LOGIN',
    defaultValue: true,
  );

  /// Checks whether live project credentials have been supplied.
  static bool get isConfigured {
    return url.isNotEmpty &&
        anonKey.isNotEmpty &&
        !url.contains('placeholder') &&
        !url.contains('your-project');
  }

  /// Initializes the Supabase client safely.
  static Future<void> initialize() async {
    try {
      await Supabase.initialize(
        url: url,
        anonKey: anonKey,
        authOptions: const FlutterAuthClientOptions(
          authFlowType: AuthFlowType.pkce,
        ),
        realtimeClientOptions: const RealtimeClientOptions(
          eventsPerSecond: 10,
        ),
      );
      debugPrint('[Supabase] Initialized successfully. Configured: $isConfigured');
    } catch (e) {
      debugPrint('[Supabase] Initialization notice: $e');
    }
  }

  /// Shorthand accessor for the active Supabase client.
  static SupabaseClient get client => Supabase.instance.client;
}

