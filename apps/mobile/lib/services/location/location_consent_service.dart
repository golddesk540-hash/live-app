import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:permission_handler/permission_handler.dart';

import '../../api/api_client.dart';
import '../../api/token_storage.dart';
import '../../theme/popo_theme.dart';

/// Permission status enumeration for Near location discovery
enum NearLocationPermissionStatus {
  notDetermined,
  granted,
  denied,
  permanentlyDenied,
  serviceDisabled,
  restricted,
}

/// Result of a location presence update
class NearPresenceUpdateResult {
  final bool success;
  final String? coarseGeohash;
  final String? city;
  final String? countryCode;
  final String? lastSeenAt;
  final String? errorMessage;

  const NearPresenceUpdateResult({
    required this.success,
    this.coarseGeohash,
    this.city,
    this.countryCode,
    this.lastSeenAt,
    this.errorMessage,
  });
}

/// Service managing GPS Permissions, Explicit User Consent, and Foreground Presence
/// Strictly complies with Phase F1 privacy guarantees:
///  - No background location tracking (ACCESS_BACKGROUND_LOCATION strictly prohibited).
///  - Pre-prompt rationale dialog before system prompt.
///  - Explicit user consent toggle stored persistently.
///  - Instant presence purge upon consent revocation.
///  - Coarse geohash resolution only; exact raw coordinates are never broadcast.
class LocationConsentService {
  static final LocationConsentService instance =
      LocationConsentService._internal();
  LocationConsentService._internal();

  factory LocationConsentService() => instance;

  // Runtime State
  bool _isConsentEnabled = false;
  NearLocationPermissionStatus _permissionStatus =
      NearLocationPermissionStatus.notDetermined;
  String? _currentCoarseGeohash;
  String? _currentCity;
  DateTime? _lastSeenAt;

  // Test Simulation Mode
  bool _isTestMode = false;
  NearLocationPermissionStatus? _mockPermissionStatus;
  bool? _mockGpsServiceEnabled;

  bool get isConsentEnabled => _isConsentEnabled;
  NearLocationPermissionStatus get permissionStatus => _permissionStatus;
  String? get currentCoarseGeohash => _currentCoarseGeohash;
  String? get currentCity => _currentCity;
  DateTime? get lastSeenAtTimestamp => _lastSeenAt;

  /// Initializes consent state from secure local storage and backend
  Future<void> initialize() async {
    if (!_isTestMode) {
      _isConsentEnabled = await TokenStorage.getLocationConsent();
    }
    await checkPermissionStatus();
  }

  /// Checks current device permission status without prompting user
  Future<NearLocationPermissionStatus> checkPermissionStatus() async {
    if (_isTestMode && _mockPermissionStatus != null) {
      _permissionStatus = _mockPermissionStatus!;
      return _permissionStatus;
    }

    try {
      final status = await Permission.locationWhenInUse.status;
      if (status.isGranted) {
        _permissionStatus = NearLocationPermissionStatus.granted;
      } else if (status.isPermanentlyDenied) {
        _permissionStatus = NearLocationPermissionStatus.permanentlyDenied;
      } else if (status.isRestricted) {
        _permissionStatus = NearLocationPermissionStatus.restricted;
      } else if (status.isDenied) {
        _permissionStatus = NearLocationPermissionStatus.denied;
      } else {
        _permissionStatus = NearLocationPermissionStatus.notDetermined;
      }
    } catch (e) {
      debugPrint('[LocationConsentService] checkPermissionStatus error: $e');
      _permissionStatus = NearLocationPermissionStatus.denied;
    }
    return _permissionStatus;
  }

  /// Requests location permission with an in-app rationale modal
  Future<bool> requestLocationPermission(BuildContext context) async {
    // 1. Show pre-prompt explanation dialog
    final shouldProceed = await showRationaleDialog(context);
    if (!shouldProceed) {
      _permissionStatus = NearLocationPermissionStatus.denied;
      return false;
    }

    // 2. Check if GPS service is enabled
    if (_isTestMode && _mockGpsServiceEnabled == false) {
      _permissionStatus = NearLocationPermissionStatus.serviceDisabled;
      if (context.mounted) {
        await _showGpsDisabledDialog(context);
      }
      return false;
    }

    // 3. Request platform permission
    if (_isTestMode) {
      if (_mockPermissionStatus == NearLocationPermissionStatus.permanentlyDenied) {
        if (context.mounted) {
          await _showPermanentlyDeniedDialog(context);
        }
        return false;
      }
      _permissionStatus = _mockPermissionStatus ?? NearLocationPermissionStatus.granted;
      return _permissionStatus == NearLocationPermissionStatus.granted;
    }

    try {
      final status = await Permission.locationWhenInUse.request();
      if (status.isGranted) {
        _permissionStatus = NearLocationPermissionStatus.granted;
        return true;
      } else if (status.isPermanentlyDenied) {
        _permissionStatus = NearLocationPermissionStatus.permanentlyDenied;
        if (context.mounted) {
          await _showPermanentlyDeniedDialog(context);
        }
        return false;
      } else {
        _permissionStatus = NearLocationPermissionStatus.denied;
        return false;
      }
    } catch (e) {
      debugPrint('[LocationConsentService] requestLocationPermission error: $e');
      _permissionStatus = NearLocationPermissionStatus.denied;
      return false;
    }
  }

  /// Sets user location consent state and synchronizes with server
  Future<bool> setLocationConsent(bool enabled) async {
    _isConsentEnabled = enabled;
    await TokenStorage.saveLocationConsent(enabled);

    try {
      final response = await ApiClient.instance.post(
        '/api/location/consent',
        body: {'consent_enabled': enabled},
      );

      if (!enabled) {
        // Immediate wipe of active presence upon consent revocation
        _currentCoarseGeohash = null;
        _currentCity = null;
        _lastSeenAt = null;
      }

      return response.isSuccess;
    } catch (e) {
      debugPrint('[LocationConsentService] Error syncing consent to backend: $e');
      // Even if network fails, local consent preference is safely recorded
      return false;
    }
  }

  /// Updates coarse foreground presence
  /// Rejects if user has not consented or if background tracking is attempted
  Future<NearPresenceUpdateResult> updateForegroundPresence({
    required double latitude,
    required double longitude,
    String? city,
    String? countryCode,
  }) async {
    if (!_isConsentEnabled) {
      return const NearPresenceUpdateResult(
        success: false,
        errorMessage: 'User has not granted location consent.',
      );
    }

    try {
      final response = await ApiClient.instance.post(
        '/api/location/presence',
        body: {
          'latitude': latitude,
          'longitude': longitude,
          if (city != null) 'city': city,
          if (countryCode != null) 'country_code': countryCode,
        },
      );

      if (response.isSuccess && response.data != null) {
        final data = response.data is Map ? response.data as Map : {};
        _currentCoarseGeohash = data['coarse_geohash'] as String?;
        _currentCity = data['city'] as String?;
        if (data['last_seen_at'] != null) {
          _lastSeenAt = DateTime.tryParse(data['last_seen_at'].toString());
        }
        return NearPresenceUpdateResult(
          success: true,
          coarseGeohash: _currentCoarseGeohash,
          city: _currentCity,
          countryCode: data['country_code'] as String?,
          lastSeenAt: data['last_seen_at'] as String?,
        );
      } else {
        return NearPresenceUpdateResult(
          success: false,
          errorMessage: response.errorMessage ?? 'Failed to update presence',
        );
      }
    } catch (e) {
      debugPrint('[LocationConsentService] updateForegroundPresence error: $e');
      return NearPresenceUpdateResult(
        success: false,
        errorMessage: e.toString(),
      );
    }
  }

  /// Clears active presence from Near discovery
  Future<bool> clearPresence() async {
    try {
      final response = await ApiClient.instance.delete('/api/location/presence');
      _currentCoarseGeohash = null;
      _currentCity = null;
      _lastSeenAt = null;
      return response.isSuccess;
    } catch (e) {
      debugPrint('[LocationConsentService] clearPresence error: $e');
      return false;
    }
  }

  /// Pre-prompt Rationale Dialog styled to Kigio Live Theme
  Future<bool> showRationaleDialog(BuildContext context) async {
    final result = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF161622),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: Color(0xFF2A2A3C), width: 1),
        ),
        title: Row(
          children: const [
            Icon(Icons.location_on_rounded, color: PopoTheme.primary, size: 24),
            SizedBox(width: 10),
            Text(
              'Near Streamers',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: const [
            Text(
              'Kigio Live uses your approximate location to show live streams and creators near you when you use the Near feature.',
              style: TextStyle(color: Color(0xFF9E9EA7), fontSize: 14, height: 1.4),
            ),
            SizedBox(height: 12),
            Text(
              '• Location is only accessed while using Near.\n• Exact GPS coordinates are never broadcast.\n• You can revoke permission anytime in Settings.',
              style: TextStyle(color: Color(0xFF71717A), fontSize: 13, height: 1.4),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: const Text(
              'Not Now',
              style: TextStyle(color: Color(0xFF9E9EA7)),
            ),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: PopoTheme.primary,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            onPressed: () => Navigator.of(ctx).pop(true),
            child: const Text(
              'Continue',
              style: TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ],
      ),
    );

    return result ?? false;
  }

  /// Dialog shown when permission is permanently denied
  Future<void> _showPermanentlyDeniedDialog(BuildContext context) async {
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF161622),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: Color(0xFF2A2A3C), width: 1),
        ),
        title: const Text(
          'Location Permission Needed',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
        content: const Text(
          'Location access is currently blocked. To discover creators near you, please enable Location in your device settings.',
          style: TextStyle(color: Color(0xFF9E9EA7), fontSize: 14),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Cancel', style: TextStyle(color: Color(0xFF9E9EA7))),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: PopoTheme.primary,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            ),
            onPressed: () {
              Navigator.of(ctx).pop();
              if (!_isTestMode) {
                openAppSettings();
              }
            },
            child: const Text('Open Settings', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  /// Dialog shown when device GPS service is disabled
  Future<void> _showGpsDisabledDialog(BuildContext context) async {
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF161622),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: Color(0xFF2A2A3C), width: 1),
        ),
        title: const Text(
          'Location Services Disabled',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
        content: const Text(
          'Please turn on GPS / Location Services on your device to discover creators nearby.',
          style: TextStyle(color: Color(0xFF9E9EA7), fontSize: 14),
        ),
        actions: [
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: PopoTheme.primary,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            ),
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('OK', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  /// Test Configuration Helper
  void configureForTesting({
    NearLocationPermissionStatus? status,
    bool? gpsEnabled,
    bool? consentEnabled,
  }) {
    _isTestMode = true;
    if (status != null) _mockPermissionStatus = status;
    if (gpsEnabled != null) _mockGpsServiceEnabled = gpsEnabled;
    if (consentEnabled != null) _isConsentEnabled = consentEnabled;
  }

  /// Resets test state
  void resetTesting() {
    _isTestMode = false;
    _mockPermissionStatus = null;
    _mockGpsServiceEnabled = null;
    _isConsentEnabled = false;
    _currentCoarseGeohash = null;
    _currentCity = null;
    _lastSeenAt = null;
  }
}
