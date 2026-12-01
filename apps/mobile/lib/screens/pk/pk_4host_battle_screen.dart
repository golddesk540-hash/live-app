import 'dart:async';
import 'package:flutter/material.dart';
import '../../theme/popo_theme.dart';
import '../../services/pk/pk_4host_service.dart';
import '../../api/services/ws_service.dart';
import '../../widgets/popo_error_state.dart';
import '../../widgets/popo_loading_indicator.dart';
import 'pk_4host_result_screen.dart';

class Pk4HostBattleScreen extends StatefulWidget {
  final String battleId;
  final FourHostBattleState? initialState;

  const Pk4HostBattleScreen({
    super.key,
    required this.battleId,
    this.initialState,
  });

  @override
  State<Pk4HostBattleScreen> createState() => _Pk4HostBattleScreenState();
}

class _Pk4HostBattleScreenState extends State<Pk4HostBattleScreen> {
  final Pk4HostService _service = Pk4HostService();
  FourHostBattleState? _battle;
  bool _isLoading = true;
  bool _isSendingGift = false;
  String? _error;
  Timer? _countdownTimer;
  int _remainingSeconds = 300;
  int _selectedSlot = 1;

  @override
  void initState() {
    super.initState();
    if (widget.initialState != null) {
      _battle = widget.initialState;
      _remainingSeconds = widget.initialState!.remainingSeconds;
      _isLoading = false;
      _startTimer();
    } else {
      _loadBattleState();
    }
    _bindWebSocketEvents();
  }

  void _bindWebSocketEvents() {
    WsService.instance.on('ws:pk_4host_score_updated', _onScoreUpdated);
    WsService.instance.on('ws:pk_4host_completed', _onBattleCompleted);
    WsService.instance.on('ws:pk_4host_cancelled', _onBattleCancelled);
  }

  @override
  void dispose() {
    _countdownTimer?.cancel();
    WsService.instance.off('ws:pk_4host_score_updated', _onScoreUpdated);
    WsService.instance.off('ws:pk_4host_completed', _onBattleCompleted);
    WsService.instance.off('ws:pk_4host_cancelled', _onBattleCancelled);
    super.dispose();
  }

  void _onScoreUpdated(dynamic data) {
    if (!mounted || data is! Map) return;
    if (data['battleId']?.toString() != widget.battleId) return;
    _loadBattleState();
  }

  void _onBattleCompleted(dynamic data) {
    if (!mounted || data is! Map) return;
    if (data['battleId']?.toString() != widget.battleId) return;
    _countdownTimer?.cancel();
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(
        builder: (_) => Pk4HostResultScreen(battleId: widget.battleId),
      ),
    );
  }

  void _onBattleCancelled(dynamic data) {
    if (!mounted || data is! Map) return;
    if (data['battleId']?.toString() != widget.battleId) return;
    _countdownTimer?.cancel();
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('4-Host PK Battle was cancelled.')),
    );
    Navigator.pop(context);
  }

  void _startTimer() {
    _countdownTimer?.cancel();
    _countdownTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (_remainingSeconds > 0) {
        setState(() => _remainingSeconds--);
      } else {
        _countdownTimer?.cancel();
      }
    });
  }

  Future<void> _loadBattleState() async {
    final res = await _service.getBattle(widget.battleId);
    if (!mounted) return;
    if (res.isSuccess && res.data != null) {
      setState(() {
        _battle = res.data;
        _remainingSeconds = res.data!.remainingSeconds;
        _isLoading = false;
        _error = null;
      });
      if (res.data!.status == 'active') {
        _startTimer();
      } else if (res.data!.status == 'completed') {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (_) => Pk4HostResultScreen(battleId: widget.battleId),
          ),
        );
      }
    } else {
      setState(() {
        _error = res.errorMessage;
        _isLoading = false;
      });
    }
  }

  Future<void> _sendGiftToSlot(int slotNumber, String giftId) async {
    if (_isSendingGift) return;
    setState(() => _isSendingGift = true);

    final res = await _service.scoreSlot(
      battleId: widget.battleId,
      slotNumber: slotNumber,
      giftId: giftId,
      quantity: 1,
      idempotencyKey:
          'pk4h_mob_${widget.battleId}_${slotNumber}_${DateTime.now().millisecondsSinceEpoch}',
    );

    if (!mounted) return;
    setState(() => _isSendingGift = false);

    if (res.isSuccess) {
      await _loadBattleState();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
            content: Text(res.error ?? 'Failed to send gift'),
            backgroundColor: Colors.redAccent),
      );
    }
  }

  Future<void> _finishBattleNow() async {
    final res = await _service.completeBattle(widget.battleId);
    if (!mounted) return;
    if (res.isSuccess) {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => Pk4HostResultScreen(
            battleId: widget.battleId,
            initialResult: res.data?['result'] as Map<String, dynamic>?,
          ),
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
            content: Text(res.error ?? 'Failed to complete battle'),
            backgroundColor: Colors.redAccent),
      );
    }
  }

  String _formatTimer(int secs) {
    final m = (secs ~/ 60).toString().padLeft(2, '0');
    final s = (secs % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: PopoTheme.background,
      appBar: AppBar(
        backgroundColor: PopoTheme.background,
        elevation: 0,
        title: Row(
          children: [
            const Text(
              '4-Host PK Arena',
              style: TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                  fontSize: 17),
            ),
            const Spacer(),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: PopoTheme.primary.withOpacity(0.2),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: PopoTheme.primary),
              ),
              child: Text(
                _formatTimer(_remainingSeconds),
                style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 13),
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: Colors.white70),
            onPressed: _loadBattleState,
            tooltip: 'Sync State',
          ),
        ],
      ),
      body: SafeArea(
        child: _isLoading
            ? const Center(
                child: PopoLoadingIndicator(
                  key: Key('pk4host_loading_state'),
                  color: PopoTheme.primary,
                ),
              )
            : _error != null
                ? PopoErrorState(
                    key: const Key('pk4host_error_state'),
                    title: '4-Host PK Unavailable',
                    message: _error!,
                    onRetry: _loadBattleState,
                  )
                : _buildBattleArena(),
      ),
    );
  }

  Widget _buildBattleArena() {
    final parts = _battle?.participants ?? [];
    final totalScore = parts.fold<int>(0, (sum, p) => sum + p.score);
    final slotColors = [
      PopoTheme.primary,
      const Color(0xFF00E5FF),
      const Color(0xFFFFB800),
      const Color(0xFF8B5CF6),
    ];

    return Column(
      children: [
        // Four-Lane Scoreboard Progress Bar
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: SizedBox(
              height: 12,
              child: Row(
                children: List.generate(4, (idx) {
                  final slot = idx + 1;
                  final p =
                      parts.where((x) => x.slotNumber == slot).firstOrNull;
                  final score = p?.score ?? 0;
                  final flex = totalScore == 0 ? 1 : (score > 0 ? score : 1);
                  return Expanded(
                    flex: flex,
                    child: Container(color: slotColors[idx]),
                  );
                }),
              ),
            ),
          ),
        ),

        // 2x2 Grid of 4 Host Lanes
        Expanded(
          child: GridView.builder(
            padding: const EdgeInsets.all(14),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 0.85,
            ),
            itemCount: 4,
            itemBuilder: (ctx, idx) {
              final slot = idx + 1;
              final p = parts.where((x) => x.slotNumber == slot).firstOrNull;
              final isSelected = _selectedSlot == slot;
              final laneColor = slotColors[idx];

              return GestureDetector(
                key: Key('pk_4host_lane_$slot'),
                onTap: () => setState(() => _selectedSlot = slot),
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: PopoTheme.surface,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: isSelected ? laneColor : PopoTheme.borderSubtle,
                      width: isSelected ? 2.2 : 1,
                    ),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: laneColor.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              'Slot $slot',
                              style: TextStyle(
                                  color: laneColor,
                                  fontSize: 11,
                                  fontWeight: FontWeight.bold),
                            ),
                          ),
                          if (p != null &&
                              _battle?.leadingHostId == p.hostId &&
                              p.score > 0)
                            const Text('👑', style: TextStyle(fontSize: 16)),
                        ],
                      ),
                      CircleAvatar(
                        radius: 28,
                        backgroundColor: laneColor.withOpacity(0.3),
                        child: Text(
                          p?.hostNickname.substring(0, 1).toUpperCase() ??
                              '$slot',
                          style: const TextStyle(
                              color: Colors.white,
                              fontSize: 20,
                              fontWeight: FontWeight.bold),
                        ),
                      ),
                      Text(
                        p?.hostNickname ?? 'Empty Slot',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                            fontSize: 14),
                      ),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        decoration: BoxDecoration(
                          color: Colors.black26,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Center(
                          child: Text(
                            '${p?.score ?? 0} pts',
                            key: Key('pk_4host_score_$slot'),
                            style: TextStyle(
                                color: laneColor,
                                fontWeight: FontWeight.bold,
                                fontSize: 15),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),

        // Bottom Gift Support & Complete Bar
        Container(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 16),
          decoration: const BoxDecoration(
            color: Color(0xFF161622),
            borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
          ),
          child: Column(
            children: [
              Text(
                'Supporting Slot $_selectedSlot',
                style: const TextStyle(color: Colors.white70, fontSize: 12),
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton.icon(
                      key: const Key('pk_4host_send_gift_btn'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: PopoTheme.primary,
                        padding: const EdgeInsets.symmetric(vertical: 12),
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: _isSendingGift
                          ? null
                          : () => _sendGiftToSlot(_selectedSlot, 'rose'),
                      icon: const Icon(Icons.card_giftcard_rounded,
                          color: Colors.white, size: 18),
                      label: Text(
                        _isSendingGift
                            ? 'Sending...'
                            : 'Send Gift to Slot $_selectedSlot',
                        style: const TextStyle(
                            color: Colors.white, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  ElevatedButton(
                    key: const Key('pk_4host_complete_btn'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.amber.shade700,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 14, vertical: 12),
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12)),
                    ),
                    onPressed: _finishBattleNow,
                    child: const Text('End PK',
                        style: TextStyle(
                            color: Colors.white, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}
