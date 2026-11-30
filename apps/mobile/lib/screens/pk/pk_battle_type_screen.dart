import 'package:flutter/material.dart';

import '../../api/api_config.dart';
import '../../design/design_fixtures.dart';
import '../../theme/popo_theme.dart';
import 'pk_4host_lobby_screen.dart';
import 'pk_invite_screen.dart';

/// Screen 1/4 of PK Battle Flow: PK Type Selection
/// Supports 1v1 PK Battle and (when USE_PK_4HOST is enabled) 4-Host PK Battle.
class PkBattleTypeScreen extends StatefulWidget {
  final FixtureLiveRoom? room;

  const PkBattleTypeScreen({
    super.key,
    this.room,
  });

  @override
  State<PkBattleTypeScreen> createState() => _PkBattleTypeScreenState();
}

class _PkBattleTypeScreenState extends State<PkBattleTypeScreen> {
  String _selectedType = '1v1';

  void _onContinue() {
    if (_selectedType == '4_host' && ApiConfig.pk4HostFeatureEnabled) {
      Navigator.of(context).push(
        MaterialPageRoute(
          builder: (_) => Pk4HostLobbyScreen(
            roomNumber: widget.room?.id,
          ),
        ),
      );
      return;
    }

    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => PkInviteScreen(
          currentRoom: widget.room,
          battleType: '1v1',
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final hostName = widget.room?.hostNickname ?? 'Broadcaster';
    final roomTitle = widget.room?.title ?? 'Live Battle Room';

    return Scaffold(
      backgroundColor: PopoTheme.bgSurface,
      appBar: AppBar(
        backgroundColor: PopoTheme.surface,
        elevation: 0,
        leading: IconButton(
          key: const Key('pk_type_back_button'),
          icon: const Icon(Icons.arrow_back_rounded,
              color: PopoTheme.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
        title: const Text(
          'Select PK Type',
          style: TextStyle(
            color: PopoTheme.textPrimary,
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Host Context Header Pill
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: PopoTheme.surface,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: PopoTheme.borderSubtle),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: const BoxDecoration(
                        shape: BoxShape.circle,
                        gradient: PopoTheme.ctaGradient,
                      ),
                      child: const Center(
                        child: Text(
                          '⚔️',
                          style: TextStyle(fontSize: 18),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            hostName,
                            style: const TextStyle(
                              color: PopoTheme.textPrimary,
                              fontSize: 14,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            roomTitle,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              color: PopoTheme.textSecondary,
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              const Text(
                'AVAILABLE BATTLE FORMAT',
                style: TextStyle(
                  color: PopoTheme.textSecondary,
                  fontSize: 12,
                  letterSpacing: 0.8,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 12),

              // 1v1 PK Battle Selection Card
              GestureDetector(
                key: const Key('pk_type_1v1_card'),
                onTap: () {
                  setState(() => _selectedType = '1v1');
                },
                child: Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: PopoTheme.surface,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: _selectedType == '1v1'
                          ? PopoTheme.primary
                          : PopoTheme.borderSubtle,
                      width: _selectedType == '1v1' ? 2 : 1,
                    ),
                    boxShadow: _selectedType == '1v1'
                        ? [
                            BoxShadow(
                              color: PopoTheme.primary.withOpacity(0.25),
                              blurRadius: 16,
                              offset: const Offset(0, 4),
                            ),
                          ]
                        : null,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: PopoTheme.primary,
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: const Text(
                                  '1 vs 1',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: PopoTheme.searchFill,
                                  borderRadius: BorderRadius.circular(8),
                                  border:
                                      Border.all(color: PopoTheme.borderSubtle),
                                ),
                                child: const Text(
                                  '3 Minutes',
                                  style: TextStyle(
                                    color: PopoTheme.primary,
                                    fontSize: 11,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          // Selected Checkmark
                          if (_selectedType == '1v1')
                            Container(
                              width: 26,
                              height: 26,
                              decoration: const BoxDecoration(
                                shape: BoxShape.circle,
                                color: PopoTheme.primary,
                              ),
                              child: const Icon(
                                Icons.check_rounded,
                                color: Colors.white,
                                size: 16,
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 14),

                      const Text(
                        '1v1 PK Faceoff',
                        style: TextStyle(
                          color: PopoTheme.textPrimary,
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Classic head-to-head broadcaster battle. Broadcasters compete across 3 intense rounds where audience gifts determine the victor.',
                        style: TextStyle(
                          color: PopoTheme.textSecondary,
                          fontSize: 13,
                          height: 1.4,
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Features summary
                      const Row(
                        children: [
                          Icon(Icons.flash_on_rounded,
                              color: PopoTheme.gold, size: 16),
                          SizedBox(width: 6),
                          Expanded(
                            child: Text(
                              'Live dynamic score bar & interactive cheering',
                              style: TextStyle(
                                color: PopoTheme.textSecondary,
                                fontSize: 12,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              if (ApiConfig.pk4HostFeatureEnabled) ...[
                const SizedBox(height: 14),
                GestureDetector(
                  key: const Key('pk_type_4host_card'),
                  onTap: () {
                    setState(() => _selectedType = '4_host');
                  },
                  child: Container(
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      color: PopoTheme.surface,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: _selectedType == '4_host'
                            ? PopoTheme.primary
                            : PopoTheme.borderSubtle,
                        width: _selectedType == '4_host' ? 2 : 1,
                      ),
                      boxShadow: _selectedType == '4_host'
                          ? [
                              BoxShadow(
                                color: PopoTheme.primary.withOpacity(0.25),
                                blurRadius: 16,
                                offset: const Offset(0, 4),
                              ),
                            ]
                          : null,
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                        horizontal: 8, vertical: 3),
                                    decoration: BoxDecoration(
                                      color: PopoTheme.primaryDeep,
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: const Text(
                                      '4-Host PK',
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontSize: 11,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Flexible(
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(
                                          horizontal: 8, vertical: 3),
                                      decoration: BoxDecoration(
                                        color: PopoTheme.searchFill,
                                        borderRadius: BorderRadius.circular(8),
                                        border: Border.all(
                                            color: PopoTheme.borderSubtle),
                                      ),
                                      child: const Text(
                                        '4 Score Lanes',
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: TextStyle(
                                          color: PopoTheme.textSecondary,
                                          fontSize: 11,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            if (_selectedType == '4_host') ...[
                              const SizedBox(width: 6),
                              Container(
                                width: 26,
                                height: 26,
                                decoration: const BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: PopoTheme.primary,
                                ),
                                child: const Icon(
                                  Icons.check_rounded,
                                  color: Colors.white,
                                  size: 16,
                                ),
                              ),
                            ],
                          ],
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          '4-Host PK Arena',
                          style: TextStyle(
                            color: PopoTheme.textPrimary,
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 6),
                        const Text(
                          'Four broadcasters compete simultaneously across four independent score lanes with live rankings and winner boost.',
                          style: TextStyle(
                            color: PopoTheme.textSecondary,
                            fontSize: 13,
                            height: 1.4,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],

              const SizedBox(height: 24),

              // Information Notice
              const Center(
                child: Text(
                  'Demonstration PK Arena · Standard 1v1 Battle Mode Only',
                  style: TextStyle(
                    color: PopoTheme.textSecondary,
                    fontSize: 11,
                  ),
                ),
              ),
              const SizedBox(height: 14),

              // Continue CTA
              Container(
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(16),
                  gradient: PopoTheme.ctaGradient,
                  boxShadow: [
                    BoxShadow(
                      color: PopoTheme.primary.withOpacity(0.4),
                      blurRadius: 14,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Material(
                  color: Colors.transparent,
                  child: InkWell(
                    key: const Key('pk_type_continue_button'),
                    borderRadius: BorderRadius.circular(16),
                    onTap: _onContinue,
                    child: const Padding(
                      padding: EdgeInsets.symmetric(vertical: 16),
                      child: Center(
                        child: Text(
                          'Continue to Host Invite',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 0.5,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
    );
  }
}
