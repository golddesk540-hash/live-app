import 'dart:io';

import 'package:flutter/foundation.dart';

/// Environment tiers for the Popo Live mobile application
enum ApiEnvironment { development, testing, production }

/// Centralized configuration for backend connectivity, base URLs, and timeout settings
class ApiConfig {
  static ApiEnvironment _currentEnvironment = ApiEnvironment.production;
  static String? _customBaseUrl;

  /// Default production VPS URL (https://kigolive.com)
  static const String productionBaseUrl = 'https://kigolive.com';

  /// Default local Android emulator host mapping (10.0.2.2 maps to host 127.0.0.1)
  static const String androidEmulatorBaseUrl = 'http://10.0.2.2:3000';

  /// Default local iOS simulator / desktop localhost
  static const String localhostBaseUrl = 'http://localhost:3000';

  /// Request timeout durations
  static const Duration connectTimeout = Duration(seconds: 15);
  static const Duration receiveTimeout = Duration(seconds: 15);

  /// Module-level feature flag controlling whether the Live Streaming screens
  /// read from the live backend database (true) or design fixtures (false).
  /// Under Phase S1 (Final Working Plan), default is true. Can be overridden via --dart-define=USE_LIVE_API=false.
  static bool useLiveApi = const bool.fromEnvironment('USE_LIVE_API', defaultValue: true);

  /// Module-level feature flag controlling whether Party screens
  /// read from the live backend database (true) or design fixtures (false).
  /// Under Phase S1 (Final Working Plan), default is true. Can be overridden via --dart-define=USE_PARTY_API=false.
  static bool usePartyApi = const bool.fromEnvironment('USE_PARTY_API', defaultValue: true);

  /// Module-level feature flag controlling whether Message screens
  /// read from the live backend database (true) or design fixtures (false).
  /// Preserves full design fixture compatibility when disabled.
  static bool useMessageApi = const bool.fromEnvironment('USE_MESSAGE_API', defaultValue: true);

  /// Module-level feature flag controlling whether Square Social Feed & Posts
  /// read from the live backend database (true) or design fixtures (false).
  /// Under Phase B8, Square and Messaging share backend module activation.
  static bool get useSquareApi => useMessageApi;

  /// Module-level feature flag controlling whether Economy (Coins/Points/Gifts/Transactions) screens
  /// read from the live backend database (true) or design fixtures (false).
  /// Preserves full design fixture compatibility when disabled.
  static bool useEconomyApi = const bool.fromEnvironment('USE_ECONOMY_API', defaultValue: true);
  static bool get economy => useEconomyApi;

  /// Module-level feature flag controlling whether VIP, Rewards, Rankings, Honor & Medals screens
  /// read from the live backend database (true) or design fixtures (false).
  /// Preserves full design fixture compatibility when disabled.
  static bool useVipApi = const bool.fromEnvironment('USE_VIP_API', defaultValue: true);
  static bool get vip => useVipApi;

  /// Module-level feature flag controlling whether Store, Bag & Redeem screens
  /// read from the live backend database (true) or design fixtures (false).
  /// Preserves full design fixture compatibility when disabled.
  static bool useStoreApi = const bool.fromEnvironment('USE_STORE_API', defaultValue: true);
  static bool get store => useStoreApi;

  /// Module-level feature flag controlling whether Community screens
  /// (Fan Club, Guardian, Invite, Honor/Level, Poster, Watch History)
  /// read from the live backend database (true) or design fixtures (false).
  /// Preserves full design fixture compatibility when disabled.
  static bool useCommunityApi = const bool.fromEnvironment('USE_COMMUNITY_API', defaultValue: true);
  static bool get community => useCommunityApi;

  /// Module-level feature flag controlling whether Business Centers, Support,
  /// Settings, and Profiles final screens read from the live backend database (true)
  /// or design fixtures (false). Preserves full design fixture compatibility when disabled.
  static bool useFinalApi = const bool.fromEnvironment('USE_FINAL_API', defaultValue: true);
  static bool get finalFlag => useFinalApi;
  static bool get finalApi => useFinalApi;

  // =========================================================================
  // Phase 8: Production Provider Feature Flags (All Default false)
  // When false, application strictly maintains Phase 7 database / mock logic.
  // =========================================================================
  static bool useRealOtp = const bool.fromEnvironment('USE_REAL_OTP', defaultValue: false);
  static bool useRealStorage = const bool.fromEnvironment('USE_REAL_STORAGE', defaultValue: false);
  static bool useRealPosterGen = const bool.fromEnvironment('USE_REAL_POSTER_GEN', defaultValue: false);
  static bool useRealWebsocket = const bool.fromEnvironment('USE_REAL_WEBSOCKET', defaultValue: false);
  static bool useRealMedia = const bool.fromEnvironment('USE_REAL_MEDIA', defaultValue: false);
  static bool useRealPartyMedia = const bool.fromEnvironment('USE_REAL_PARTY_MEDIA', defaultValue: false);
  static bool useRealPayments = const bool.fromEnvironment('USE_REAL_PAYMENTS', defaultValue: false);
  static bool useRealPush = const bool.fromEnvironment('USE_REAL_PUSH', defaultValue: false);
  static bool useRealKyc = const bool.fromEnvironment('USE_REAL_KYC', defaultValue: false);
  static bool useRealPayout = const bool.fromEnvironment('USE_REAL_PAYOUT', defaultValue: false);
  static bool useRealAdmin = const bool.fromEnvironment('USE_REAL_ADMIN', defaultValue: false);

  // =========================================================================
  // Full Parity Phase F1 & S5: Near / GPS Discovery Feature Flags
  // =========================================================================
  static bool useNear = const bool.fromEnvironment('USE_NEAR', defaultValue: true);
  static bool useNearApi = const bool.fromEnvironment('USE_NEAR_API', defaultValue: true);
  static bool nearFeatureEnabled = true;

  // =========================================================================
  // Full Parity Phase F2: Paid 1-to-1 Video Call Feature Flags
  // =========================================================================
  static bool useVideoCallApi = const bool.fromEnvironment('USE_VIDEO_CALL_API', defaultValue: true);
  static bool videoCallFeatureEnabled = true;
  static bool get useVideoCall => videoCallFeatureEnabled && useVideoCallApi;
  static bool get videoCall => useVideoCall;

  // =========================================================================
  // Full Parity Phase F3 & S5: Lucky / Random Gifts Feature Flags
  // =========================================================================
  static bool useLuckyGiftsApi = const bool.fromEnvironment('USE_LUCKY_GIFTS_API', defaultValue: true);
  static bool luckyGiftsFeatureEnabled = true;
  static bool get useLuckyGifts => luckyGiftsFeatureEnabled && useLuckyGiftsApi;
  static bool get luckyGifts => useLuckyGifts;

  // =========================================================================
  // Full Parity Phase F4: 4-Host PK Feature Flags (ACTIVATED IN F4 PROMPT 4)
  // =========================================================================
  static bool usePk4HostApi = const bool.fromEnvironment('USE_PK_4HOST_API', defaultValue: true);
  static bool pk4HostFeatureEnabled = true;
  static bool get usePk4Host => pk4HostFeatureEnabled && usePk4HostApi;
  static bool get pk4Host => usePk4Host;

  // =========================================================================
  // Full Parity Phase F5: Second-Level Agent Commission Flags (ACTIVATED F5)
  // =========================================================================
  static bool useAgentL2Api = const bool.fromEnvironment('USE_AGENT_L2_API', defaultValue: true);
  static bool agentL2FeatureEnabled = true;

  // =========================================================================
  // Full Parity Phase F6: Store Distribution Flags (DEFAULT OFF)
  // =========================================================================
  static bool useHuaweiStore = const bool.fromEnvironment('USE_HUAWEI_STORE', defaultValue: false);
  static bool useDirectApk = const bool.fromEnvironment('USE_DIRECT_APK', defaultValue: false);

  /// Application version header for backend analytics
  static const String appVersion = '1.0.0';

  /// Gets current active environment
  static ApiEnvironment get currentEnvironment => _currentEnvironment;

  /// Switches active environment
  static void setEnvironment(ApiEnvironment environment) {
    _currentEnvironment = environment;
  }

  /// Sets custom base URL override (e.g. for testing against LAN physical device IP)
  static void setCustomBaseUrl(String? url) {
    if (url != null && url.isNotEmpty) {
      _customBaseUrl = url.endsWith('/')
          ? url.substring(0, url.length - 1)
          : url;
    } else {
      _customBaseUrl = null;
    }
  }

  /// Resolves effective base URL based on environment, platform, and overrides
  static String get baseUrl {
    // 1. Check dart-define compile-time override
    const String dartDefineUrl = String.fromEnvironment(
      'API_BASE_URL',
      defaultValue: '',
    );
    if (dartDefineUrl.isNotEmpty) {
      return dartDefineUrl.endsWith('/')
          ? dartDefineUrl.substring(0, dartDefineUrl.length - 1)
          : dartDefineUrl;
    }

    // 2. Check runtime custom URL override
    if (_customBaseUrl != null && _customBaseUrl!.isNotEmpty) {
      return _customBaseUrl!;
    }

    // 3. Resolve based on environment
    switch (_currentEnvironment) {
      case ApiEnvironment.production:
        return productionBaseUrl;

      case ApiEnvironment.testing:
        return productionBaseUrl;

      case ApiEnvironment.development:
        if (kIsWeb) return '';
        try {
          if (Platform.isAndroid) {
            return androidEmulatorBaseUrl;
          } else if (Platform.isIOS) {
            return localhostBaseUrl;
          }
        } catch (_) {}
        return localhostBaseUrl;
    }
  }

  /// Formats user-agent string for mobile network requests
  static String get userAgent {
    String os = 'unknown';
    if (!kIsWeb) {
      try {
        os = Platform.operatingSystem;
      } catch (_) {}
    } else {
      os = 'web';
    }
    return 'PopoLive-Mobile/$appVersion ($os; Dart/${Platform.version.split(' ').first})';
  }
}
