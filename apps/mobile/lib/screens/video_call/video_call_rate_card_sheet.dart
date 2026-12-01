import 'package:flutter/material.dart';
import '../../models/video_call/video_call_models.dart';
import '../../services/video_call/video_call_api_service.dart';
import 'call_request_screen.dart';
import '../../theme/popo_theme.dart';

/// POPO LIVE — VIDEO CALL RATE CARD & PRE-FLIGHT BALANCE SHEET
class VideoCallRateCardSheet extends StatefulWidget {
  final String hostUserId;
  final String hostNickname;
  final String hostAvatarUrl;

  const VideoCallRateCardSheet({
    super.key,
    required this.hostUserId,
    required this.hostNickname,
    required this.hostAvatarUrl,
  });

  static Future<void> show(
    BuildContext context, {
    required String hostUserId,
    required String hostNickname,
    required String hostAvatarUrl,
  }) {
    return showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (_) => VideoCallRateCardSheet(
        hostUserId: hostUserId,
        hostNickname: hostNickname,
        hostAvatarUrl: hostAvatarUrl,
      ),
    );
  }

  @override
  State<VideoCallRateCardSheet> createState() => _VideoCallRateCardSheetState();
}

class _VideoCallRateCardSheetState extends State<VideoCallRateCardSheet> {
  bool _isLoading = true;
  VideoCallRateModel? _rate;
  int _walletBalance = 0;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final rates = await VideoCallApiService.instance
          .fetchRates(hostUserId: widget.hostUserId);
      final balance =
          await VideoCallApiService.instance.fetchWalletCoinBalance();

      if (mounted) {
        setState(() {
          _rate = rates.isNotEmpty ? rates.first : null;
          _walletBalance = balance;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _errorMessage = e.toString();
          _isLoading = false;
        });
      }
    }
  }

  void _onStartCall() {
    if (_rate == null) return;
    final coinsRequired = _rate!.coinsPerMinute;

    if (_walletBalance < coinsRequired) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'Insufficient coins! You need at least $coinsRequired coins for 1 minute (Available: $_walletBalance).',
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
          backgroundColor: PopoTheme.primary,
        ),
      );
      return;
    }

    Navigator.pop(context); // Close sheet
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => CallRequestScreen(
          receiverId: widget.hostUserId,
          receiverNickname: widget.hostNickname,
          receiverAvatarUrl: widget.hostAvatarUrl,
          rate: _rate!,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final coinsRequired = _rate?.coinsPerMinute ?? 60;
    final hasEnoughCoins = _walletBalance >= coinsRequired;

    return Container(
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 32),
      decoration: const BoxDecoration(
        color: Color(0xFF16092D),
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        border: Border(top: BorderSide(color: Color(0xFF9333EA), width: 1.5)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Drag handle
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: Colors.white24,
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(height: 16),

          // Host Avatar & Nickname
          CircleAvatar(
            radius: 36,
            backgroundImage: widget.hostAvatarUrl.startsWith('http')
                ? NetworkImage(widget.hostAvatarUrl)
                : const AssetImage('assets/images/default_avatar.png')
                    as ImageProvider,
          ),
          const SizedBox(height: 10),
          Text(
            widget.hostNickname,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 18,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            '1-to-1 HD Video Call',
            style: TextStyle(color: Color(0xFFD8B4FE), fontSize: 13),
          ),
          const SizedBox(height: 20),

          if (_isLoading)
            const Padding(
              padding: EdgeInsets.all(24.0),
              child: CircularProgressIndicator(color: PopoTheme.primary),
            )
          else if (_errorMessage != null)
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    _errorMessage!,
                    textAlign: TextAlign.center,
                    style:
                        const TextStyle(color: Color(0xFF9B4DFF), fontSize: 13),
                  ),
                  const SizedBox(height: 10),
                  TextButton.icon(
                    onPressed: _loadData,
                    icon: const Icon(Icons.refresh_rounded,
                        color: PopoTheme.primary, size: 16),
                    label: const Text(
                      'Retry',
                      style: TextStyle(
                          color: PopoTheme.primary,
                          fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ),
            )
          else ...[
            // Rate Card Info Container
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF1E0C3E),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.white12),
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Call Rate',
                        style: TextStyle(color: Colors.white70, fontSize: 14),
                      ),
                      Row(
                        children: [
                          const Icon(Icons.monetization_on,
                              color: Colors.amber, size: 18),
                          const SizedBox(width: 4),
                          Text(
                            '$coinsRequired coins / min',
                            style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w900,
                              fontSize: 16,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                  const Divider(color: Colors.white10, height: 24),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Your Balance',
                        style: TextStyle(color: Colors.white70, fontSize: 14),
                      ),
                      Row(
                        children: [
                          Icon(
                            hasEnoughCoins
                                ? Icons.check_circle
                                : Icons.warning_rounded,
                            color: hasEnoughCoins
                                ? Colors.greenAccent
                                : const Color(0xFF9B4DFF),
                            size: 16,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            '$_walletBalance coins',
                            style: TextStyle(
                              color: hasEnoughCoins
                                  ? Colors.white
                                  : const Color(0xFF9B4DFF),
                              fontWeight: FontWeight.bold,
                              fontSize: 15,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),

            // Billing explanation text
            const Text(
              'Billed per accepted minute. Ringing is free. Billing starts when the call connects.',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.white38, fontSize: 11),
            ),
            const SizedBox(height: 20),

            // Action Buttons
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                onPressed: _onStartCall,
                style: ElevatedButton.styleFrom(
                  backgroundColor:
                      hasEnoughCoins ? PopoTheme.primary : Colors.white12,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(25)),
                  elevation: hasEnoughCoins ? 4 : 0,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.videocam_rounded, color: Colors.white),
                    const SizedBox(width: 8),
                    Text(
                      hasEnoughCoins
                          ? 'Call Now ($coinsRequired coins/min)'
                          : 'Insufficient Coins (Need $coinsRequired)',
                      style: TextStyle(
                        color: hasEnoughCoins ? Colors.white : Colors.white54,
                        fontSize: 15,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
