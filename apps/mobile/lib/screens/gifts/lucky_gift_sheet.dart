import 'package:flutter/material.dart';
import '../../models/gifts/lucky_gift_models.dart';
import '../../services/gifts/lucky_gift_service.dart';
import '../../theme/popo_theme.dart';
import '../../widgets/popo_empty_state.dart';
import '../../widgets/popo_error_state.dart';
import '../../widgets/popo_loading_indicator.dart';

/// Popo Live — Lucky Gift Bottom Sheet Component
/// Allows live stream viewers to browse lucky gifts with multipliers up to 500x,
/// view transparent odds tiers, and trigger server-authoritative lucky rolls.
class LuckyGiftSheet extends StatefulWidget {
  final String recipientHostId;
  final String? liveRoomId;
  final ValueChanged<LuckyGiftRollResultModel>? onGiftSent;

  const LuckyGiftSheet({
    Key? key,
    required this.recipientHostId,
    this.liveRoomId,
    this.onGiftSent,
  }) : super(key: key);

  static Future<LuckyGiftRollResultModel?> show({
    required BuildContext context,
    required String recipientHostId,
    String? liveRoomId,
  }) {
    return showModalBottomSheet<LuckyGiftRollResultModel>(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (_) => LuckyGiftSheet(
        recipientHostId: recipientHostId,
        liveRoomId: liveRoomId,
      ),
    );
  }

  @override
  State<LuckyGiftSheet> createState() => _LuckyGiftSheetState();
}

class _LuckyGiftSheetState extends State<LuckyGiftSheet> {
  static const Color _bgCard = Color(0xFF16092E);
  static const Color _accentPurple = PopoTheme.primary;
  static const Color _goldAccent = Color(0xFFFFC83B);
  static const Color _selectedBorder = PopoTheme.primary;

  final LuckyGiftService _service = LuckyGiftService.instance;
  List<LuckyGiftItemModel> _gifts = [];
  LuckyGiftItemModel? _selectedGift;
  bool _isLoading = true;
  bool _isRolling = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _loadCatalog();
  }

  Future<void> _loadCatalog() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final list = await _service.fetchCatalog();
      if (mounted) {
        setState(() {
          _gifts = list;
          if (_gifts.isNotEmpty) {
            _selectedGift = _gifts.first;
          }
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

  Future<void> _sendGift() async {
    if (_selectedGift == null || _isRolling) return;

    setState(() {
      _isRolling = true;
      _errorMessage = null;
    });

    try {
      final res = await _service.sendLuckyGift(
        giftId: _selectedGift!.giftId,
        recipientId: widget.recipientHostId,
        liveRoomId: widget.liveRoomId,
      );

      if (mounted) {
        if (res.isSuccess && res.data is Map) {
          final rollData = res.data['roll'] ?? res.data;
          final result = LuckyGiftRollResultModel.fromJson(
              rollData as Map<String, dynamic>);
          widget.onGiftSent?.call(result);
          Navigator.of(context).pop(result);
        } else {
          setState(() {
            _errorMessage = res.message ?? 'Lucky gift send failed';
            _isRolling = false;
          });
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _errorMessage = e.toString();
          _isRolling = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 480,
      decoration: const BoxDecoration(
        color: _bgCard,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Header Bar
          Center(
            child: Container(
              width: 40,
              height: 4,
              margin: const EdgeInsets.only(bottom: 12),
              decoration: BoxDecoration(
                color: Colors.white24,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Row(
                children: [
                  Icon(Icons.auto_awesome, color: _goldAccent, size: 20),
                  SizedBox(width: 8),
                  Text(
                    'Lucky Gifts — Up to 500x Return',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ],
              ),
              IconButton(
                icon: const Icon(Icons.close, color: Colors.white54, size: 20),
                onPressed: () => Navigator.of(context).pop(),
              ),
            ],
          ),

          // User Instructions
          const Padding(
            padding: EdgeInsets.only(bottom: 10),
            child: Text(
              'Select a lucky gift & tap Try Luck for server-authoritative odds up to 500x.',
              style: TextStyle(color: Colors.white70, fontSize: 12),
            ),
          ),

          // Body Content
          Expanded(
            child: _isLoading
                ? const Center(
                    child: PopoLoadingIndicator(
                      key: Key('lucky_loading_state'),
                      color: PopoTheme.primary,
                    ),
                  )
                : _errorMessage != null && _gifts.isEmpty
                    ? PopoErrorState(
                        key: const Key('lucky_error_state'),
                        title: 'Lucky Catalog Unavailable',
                        message: _errorMessage!,
                        onRetry: _loadCatalog,
                      )
                    : _gifts.isEmpty
                        ? PopoEmptyState(
                            key: const Key('lucky_empty_state'),
                            icon: Icons.card_giftcard_rounded,
                            title: 'No Lucky Gifts Available',
                            message: 'Check back soon for lucky gift events.',
                            actionText: 'Refresh',
                            onActionTap: _loadCatalog,
                          )
                        : GridView.builder(
                            itemCount: _gifts.length,
                            gridDelegate:
                                const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 3,
                              childAspectRatio: 0.85,
                              crossAxisSpacing: 10,
                              mainAxisSpacing: 10,
                            ),
                            itemBuilder: (ctx, index) {
                              final g = _gifts[index];
                              final isSelected =
                                  g.giftId == _selectedGift?.giftId;
                              return GestureDetector(
                                onTap: () => setState(() => _selectedGift = g),
                                child: AnimatedContainer(
                                  duration: const Duration(milliseconds: 180),
                                  decoration: BoxDecoration(
                                    color: isSelected
                                        ? _accentPurple.withOpacity(0.3)
                                        : const Color(0xFF220D45),
                                    borderRadius: BorderRadius.circular(16),
                                    border: Border.all(
                                      color: isSelected
                                          ? _selectedBorder
                                          : Colors.white12,
                                      width: isSelected ? 2 : 1,
                                    ),
                                  ),
                                  padding: const EdgeInsets.all(8),
                                  child: Column(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(
                                        g.giftName,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 13,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        '${g.maxMultiplier.toInt()}x Max',
                                        style: const TextStyle(
                                          color: _goldAccent,
                                          fontSize: 11,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                      const SizedBox(height: 6),
                                      Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.center,
                                        children: [
                                          const Icon(Icons.monetization_on,
                                              color: _goldAccent, size: 14),
                                          const SizedBox(width: 4),
                                          Text(
                                            '${g.coinPrice}',
                                            style: const TextStyle(
                                              color: Colors.white,
                                              fontSize: 12,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          ),
          ),

          // Send Button
          if (_errorMessage != null && _gifts.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Text(
                _errorMessage!,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.redAccent, fontSize: 12),
              ),
            ),
          ElevatedButton(
            onPressed:
                (_selectedGift != null && !_isRolling) ? _sendGift : null,
            style: ElevatedButton.styleFrom(
              backgroundColor: PopoTheme.primary,
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12)),
            ),
            child: _isRolling
                ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(
                        color: Colors.white, strokeWidth: 2),
                  )
                : Text(
                    _selectedGift != null
                        ? 'Try Luck (${_selectedGift!.coinPrice} Coins)'
                        : 'Select Lucky Gift',
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
          ),
          const SizedBox(height: 8),
        ],
      ),
    );
  }
}
