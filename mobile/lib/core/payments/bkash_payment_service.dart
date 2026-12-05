import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:url_launcher/url_launcher.dart';

import '../supabase/supabase_config.dart';

class BkashCheckoutResult {
  final bool launched;
  final bool gatewayConfigured;
  final String? provider;
  final String? paymentId;
  final String? bkashUrl;
  final String? error;

  const BkashCheckoutResult({
    required this.launched,
    required this.gatewayConfigured,
    this.provider,
    this.paymentId,
    this.bkashUrl,
    this.error,
  });
}

class BkashPaymentService {
  static String get _baseUrl =>
      SupabaseConfig.paymentGatewayUrl.replaceAll(RegExp(r'/+$'), '');

  static String get _callbackOrigin {
    final uri = Uri.tryParse(_baseUrl);
    if (uri != null && uri.hasScheme && uri.host.isNotEmpty) {
      return '${uri.scheme}://${uri.authority}';
    }
    return 'https://meetdoc-live.vercel.app';
  }

  static String get _sslCommerzCreateUrl =>
      '$_callbackOrigin/api/sslcommerz/create';

  /// Launches hosted checkout via SSLCommerz (preferred, supports bKash/Nagad/Cards
  /// with any demo phone number) and falls back to direct bKash Tokenized Checkout
  /// if SSLCommerz is not configured and paymentMethod is bKash.
  static Future<BkashCheckoutResult> startCheckout({
    required String appointmentId,
    String? customId,
    required int amount,
    String paymentMethod = 'bKash',
    String? customerName,
    String? customerEmail,
    String? payerReference,
    String? doctorName,
  }) async {
    if (!SupabaseConfig.isPaymentGatewayConfigured) {
      return const BkashCheckoutResult(
        launched: false,
        gatewayConfigured: false,
      );
    }

    // 1. Try SSLCommerz hosted checkout first (supports bKash, Nagad, Visa/Mastercard)
    try {
      final sslRes = await http.post(
        Uri.parse(_sslCommerzCreateUrl),
        headers: const {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: jsonEncode({
          'appointmentId': appointmentId,
          if (customId != null && customId.isNotEmpty) 'customId': customId,
          'amount': amount,
          'paymentMethod': paymentMethod,
          if (customerName != null && customerName.isNotEmpty)
            'customerName': customerName,
          if (customerEmail != null && customerEmail.isNotEmpty)
            'customerEmail': customerEmail,
          if (payerReference != null && payerReference.isNotEmpty)
            'customerPhone': payerReference,
          if (doctorName != null && doctorName.isNotEmpty)
            'doctorName': doctorName,
          'callbackOrigin': _callbackOrigin,
          'source': 'mobile',
        }),
      );

      final Map<String, dynamic> sslBody = sslRes.body.isNotEmpty
          ? (jsonDecode(sslRes.body) as Map<String, dynamic>)
          : <String, dynamic>{};

      if (sslRes.statusCode >= 200 && sslRes.statusCode < 300) {
        final gatewayUrl = sslBody['gatewayUrl']?.toString() ?? '';
        final tranId = sslBody['tranId']?.toString();
        if (gatewayUrl.isNotEmpty) {
          final launched = await launchUrl(
            Uri.parse(gatewayUrl),
            mode: LaunchMode.externalApplication,
          );
          if (!launched) {
            return BkashCheckoutResult(
              launched: false,
              gatewayConfigured: true,
              provider: 'SSLCommerz',
              paymentId: tranId,
              bkashUrl: gatewayUrl,
              error: 'Could not open SSLCommerz checkout in the browser.',
            );
          }
          return BkashCheckoutResult(
            launched: true,
            gatewayConfigured: true,
            provider: 'SSLCommerz',
            paymentId: tranId,
            bkashUrl: gatewayUrl,
          );
        }
      }

      // If SSLCommerz IS configured (not 503) and returned an actual error, report it.
      if (sslRes.statusCode != 503 && sslRes.statusCode != 404) {
        return BkashCheckoutResult(
          launched: false,
          gatewayConfigured: true,
          provider: 'SSLCommerz',
          error:
              sslBody['error']?.toString() ??
              'SSLCommerz checkout creation failed (HTTP ${sslRes.statusCode}).',
        );
      }
    } catch (_) {
      // Fall through to direct bKash if SSLCommerz endpoint is unavailable
    }

    if (paymentMethod != 'bKash') {
      return const BkashCheckoutResult(
        launched: false,
        gatewayConfigured: false,
      );
    }

    // 2. Fallback: Direct bKash Tokenized Checkout
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/create'),
        headers: const {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: jsonEncode({
          'appointmentId': appointmentId,
          if (customId != null && customId.isNotEmpty) 'customId': customId,
          'amount': amount,
          if (payerReference != null && payerReference.isNotEmpty)
            'payerReference': payerReference,
          'callbackOrigin': _callbackOrigin,
          'source': 'mobile',
        }),
      );

      final Map<String, dynamic> body = response.body.isNotEmpty
          ? (jsonDecode(response.body) as Map<String, dynamic>)
          : <String, dynamic>{};

      if (response.statusCode == 503) {
        return BkashCheckoutResult(
          launched: false,
          gatewayConfigured: false,
          error: body['error']?.toString(),
        );
      }

      if (response.statusCode < 200 || response.statusCode >= 300) {
        return BkashCheckoutResult(
          launched: false,
          gatewayConfigured: true,
          provider: 'bKash',
          error:
              body['error']?.toString() ??
              'bKash checkout creation failed (HTTP ${response.statusCode}).',
        );
      }

      final bkashUrl = body['bkashURL']?.toString() ?? '';
      final paymentId = body['paymentID']?.toString();
      if (bkashUrl.isEmpty) {
        return const BkashCheckoutResult(
          launched: false,
          gatewayConfigured: true,
          provider: 'bKash',
          error: 'bKash checkout URL was missing from server response.',
        );
      }

      final launched = await launchUrl(
        Uri.parse(bkashUrl),
        mode: LaunchMode.externalApplication,
      );

      if (!launched) {
        return BkashCheckoutResult(
          launched: false,
          gatewayConfigured: true,
          provider: 'bKash',
          paymentId: paymentId,
          bkashUrl: bkashUrl,
          error: 'Could not open bKash checkout in the browser.',
        );
      }

      return BkashCheckoutResult(
        launched: true,
        gatewayConfigured: true,
        provider: 'bKash',
        paymentId: paymentId,
        bkashUrl: bkashUrl,
      );
    } catch (e) {
      return BkashCheckoutResult(
        launched: false,
        gatewayConfigured: true,
        error: e.toString(),
      );
    }
  }
}
