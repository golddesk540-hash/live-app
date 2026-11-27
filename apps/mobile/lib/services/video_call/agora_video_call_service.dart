import 'package:flutter/foundation.dart';
import 'package:agora_rtc_engine/agora_rtc_engine.dart';
import 'package:permission_handler/permission_handler.dart';

enum CallMediaConnectionState {
  disconnected,
  connecting,
  connected,
  reconnecting,
  failed,
}

typedef ConnectionStateCallback = void Function(CallMediaConnectionState state);
typedef RemoteUserCallback = void Function(int remoteUid);
typedef RemoteUserLeftCallback = void Function(int remoteUid, UserOfflineReasonType reason);
typedef MediaErrorCallback = void Function(String error);

/// POPO LIVE — FLUTTER AGORA 1-TO-1 VIDEO CALL SERVICE
/// Master Plan Reference: POPO-LIVE-FULL-PARITY-PLAN.pdf (Page 3 — F2)
class AgoraVideoCallService {
  RtcEngine? _engine;
  bool _isInitialized = false;
  bool _isAudioMuted = false;
  bool _isVideoMuted = false;
  bool _isFrontCamera = true;
  int? _localUid;
  int? _remoteUid;
  CallMediaConnectionState _state = CallMediaConnectionState.disconnected;

  ConnectionStateCallback? onConnectionStateChanged;
  RemoteUserCallback? onRemoteUserJoined;
  RemoteUserLeftCallback? onRemoteUserLeft;
  MediaErrorCallback? onError;

  CallMediaConnectionState get connectionState => _state;
  bool get isAudioMuted => _isAudioMuted;
  bool get isVideoMuted => _isVideoMuted;
  bool get isFrontCamera => _isFrontCamera;
  int? get localUid => _localUid;
  int? get remoteUid => _remoteUid;
  RtcEngine? get engine => _engine;

  /// Requests runtime Camera and Microphone permissions
  Future<bool> requestMediaPermissions() async {
    final cameraStatus = await Permission.camera.request();
    final micStatus = await Permission.microphone.request();

    if (cameraStatus.isGranted && micStatus.isGranted) {
      return true;
    }

    if (cameraStatus.isPermanentlyDenied || micStatus.isPermanentlyDenied) {
      onError?.call('PERMANENTLY_DENIED: Please enable Camera and Microphone in Device Settings.');
      return false;
    }

    onError?.call('PERMISSION_DENIED: Camera and Microphone are required for video calls.');
    return false;
  }

  /// Initializes Agora RTC Engine for 1-to-1 Communication
  Future<bool> initialize({required String appId}) async {
    if (_isInitialized && _engine != null) return true;

    try {
      _engine = createAgoraRtcEngine();
      await _engine!.initialize(RtcEngineContext(
        appId: appId,
        channelProfile: ChannelProfileType.channelProfileCommunication,
      ));

      _engine!.registerEventHandler(
        RtcEngineEventHandler(
          onJoinChannelSuccess: (RtcConnection connection, int elapsed) {
            _localUid = connection.localUid;
            _updateState(CallMediaConnectionState.connected);
          },
          onUserJoined: (RtcConnection connection, int remoteUid, int elapsed) {
            _remoteUid = remoteUid;
            onRemoteUserJoined?.call(remoteUid);
          },
          onUserOffline: (RtcConnection connection, int remoteUid, UserOfflineReasonType reason) {
            if (_remoteUid == remoteUid) {
              _remoteUid = null;
            }
            onRemoteUserLeft?.call(remoteUid, reason);
          },
          onConnectionStateChanged: (
            RtcConnection connection,
            ConnectionStateType state,
            ConnectionChangedReasonType reason,
          ) {
            switch (state) {
              case ConnectionStateType.connectionStateConnecting:
                _updateState(CallMediaConnectionState.connecting);
                break;
              case ConnectionStateType.connectionStateConnected:
                _updateState(CallMediaConnectionState.connected);
                break;
              case ConnectionStateType.connectionStateReconnecting:
                _updateState(CallMediaConnectionState.reconnecting);
                break;
              case ConnectionStateType.connectionStateFailed:
                _updateState(CallMediaConnectionState.failed);
                onError?.call('Agora connection failed: $reason');
                break;
              case ConnectionStateType.connectionStateDisconnected:
                _updateState(CallMediaConnectionState.disconnected);
                break;
            }
          },
          onError: (ErrorCodeType err, String msg) {
            onError?.call('Agora Error ($err): $msg');
          },
        ),
      );

      await _engine!.enableVideo();
      await _engine!.enableAudio();
      await _engine!.startPreview();

      _isInitialized = true;
      return true;
    } catch (e) {
      onError?.call('Engine initialization error: $e');
      return false;
    }
  }

  /// Joins the authorized Agora 1-to-1 channel
  Future<bool> joinChannel({
    required String channelId,
    required String token,
    required int uid,
  }) async {
    if (_engine == null || !_isInitialized) {
      onError?.call('Engine not initialized.');
      return false;
    }

    try {
      _updateState(CallMediaConnectionState.connecting);

      const options = ChannelMediaOptions(
        clientRoleType: ClientRoleType.clientRoleBroadcaster,
        channelProfile: ChannelProfileType.channelProfileCommunication,
        publishCameraTrack: true,
        publishMicrophoneTrack: true,
        autoSubscribeAudio: true,
        autoSubscribeVideo: true,
      );

      await _engine!.joinChannel(
        token: token,
        channelId: channelId,
        uid: uid,
        options: options,
      );

      return true;
    } catch (e) {
      _updateState(CallMediaConnectionState.failed);
      onError?.call('Join channel error: $e');
      return false;
    }
  }

  /// Mutes or unmutes local microphone
  Future<void> toggleMuteAudio() async {
    if (_engine == null) return;
    _isAudioMuted = !_isAudioMuted;
    await _engine!.muteLocalAudioStream(_isAudioMuted);
  }

  /// Enables or disables local camera video stream
  Future<void> toggleCamera() async {
    if (_engine == null) return;
    _isVideoMuted = !_isVideoMuted;
    await _engine!.muteLocalVideoStream(_isVideoMuted);
  }

  /// Switches between front and rear cameras
  Future<void> switchCamera() async {
    if (_engine == null) return;
    await _engine!.switchCamera();
    _isFrontCamera = !_isFrontCamera;
  }

  /// Leaves channel and cleans up Agora resources
  Future<void> leaveChannel() async {
    if (_engine == null) return;
    try {
      await _engine!.stopPreview();
      await _engine!.leaveChannel();
    } catch (e) {
      debugPrint('Error leaving Agora channel: $e');
    } finally {
      _localUid = null;
      _remoteUid = null;
      _updateState(CallMediaConnectionState.disconnected);
    }
  }

  /// Completely releases Agora RTC engine
  Future<void> dispose() async {
    await leaveChannel();
    if (_engine != null) {
      await _engine!.release();
      _engine = null;
      _isInitialized = false;
    }
  }

  void _updateState(CallMediaConnectionState newState) {
    _state = newState;
    onConnectionStateChanged?.call(newState);
  }
}
