import 'package:flutter/material.dart';
import '../../theme/popo_theme.dart';
import '../../services/pk/pk_4host_service.dart';

class Pk4HostResultScreen extends StatefulWidget {
  final String battleId;
  final Map<String, dynamic>? initialResult;

  const Pk4HostResultScreen({
    super.key,
    required this.battleId,
    this.initialResult,
  });

  @override
  State<Pk4HostResultScreen> createState() => _Pk4HostResultScreenState();
}

class _Pk4HostResultScreenState extends State<Pk4HostResultScreen> {
  final Pk4HostService _service = Pk4HostService();
  bool _isLoading = true;
  String? _error;
  Map<String, dynamic>? _result;

  @override
  void initState() {
    super.initState();
    if (widget.initialResult != null) {
      _result = widget.initialResult;
      _isLoading = false;
    } else {
      _loadResult();
    }
  }

  Future<void> _loadResult() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    final res = await _service.getResult(widget.battleId);
    if (!mounted) return;
    if (res.isSuccess && res.data?['result'] is Map<String, dynamic>) {
      setState(() {
        _result = res.data!['result'] as Map<String, dynamic>;
        _isLoading = false;
      });
    } else {
      setState(() {
        _error = res.errorMessage;
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: PopoTheme.background,
      appBar: AppBar(
        backgroundColor: PopoTheme.background,
        elevation: 0,
        title: const Text(
          '4-Host PK Result',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
      ),
      body: SafeArea(
        child: _isLoading
            ? const Center(child: CircularProgressIndicator(color: PopoTheme.primary))
            : _error != null
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.error_outline, color: Colors.redAccent, size: 48),
                          const SizedBox(height: 12),
                          Text(
                            _error!,
                            textAlign: TextAlign.center,
                            style: const TextStyle(color: Colors.white70),
                          ),
                          const SizedBox(height: 16),
                          ElevatedButton(
                            onPressed: _loadResult,
                            child: const Text('Retry'),
                          ),
                        ],
                      ),
                    ),
                  )
                : _buildResultBody(),
      ),
    );
  }

  Widget _buildResultBody() {
    final resultType = _result?['resultType']?.toString() ?? 'winner_declared';
    final winnerNickname = _result?['winnerNickname']?.toString();
    final winnerScore = _result?['winnerScore']?.toString() ?? '0';
    final rankings = (_result?['rankings'] as List?) ?? [];
    final boost = _result?['winnerBoost'] as Map<String, dynamic>?;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Winner Banner
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: resultType == 'draw'
                    ? [const Color(0xFF2B2D42), const Color(0xFF1F2235)]
                    : [const Color(0xFF4A1230), const Color(0xFF1E1428)],
              ),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: resultType == 'draw' ? Colors.white24 : PopoTheme.gold,
                width: 1.5,
              ),
            ),
            child: Column(
              children: [
                Text(
                  resultType == 'draw' ? '🤝' : '👑',
                  style: const TextStyle(fontSize: 44),
                ),
                const SizedBox(height: 8),
                Text(
                  resultType == 'draw'
                      ? 'Battle Ended in a Tie'
                      : '${winnerNickname ?? "Winner"} Wins!',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 22,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 6),
                if (resultType != 'draw')
                  Text(
                    'Winning Score: $winnerScore pts',
                    style: const TextStyle(
                      color: PopoTheme.gold,
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
              ],
            ),
          ),

          // Approved Winner Boost Card
          if (boost != null) ...[
            const SizedBox(height: 16),
            Container(
              key: const Key('pk_4host_winner_boost_card'),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF1E293B),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: PopoTheme.cyan.withOpacity(0.5)),
              ),
              child: Row(
                children: [
                  Container(
                    width: 44,
                    height: 44,
                    decoration: BoxDecoration(
                      color: PopoTheme.cyan.withOpacity(0.15),
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.bolt_rounded, color: PopoTheme.cyan, size: 26),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          boost['title']?.toString() ?? boost['boost_title']?.toString() ?? 'Winner Boost Active',
                          style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                            fontSize: 15,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          boost['description']?.toString() ?? boost['boost_description']?.toString() ?? '+20% points for next 30 minutes',
                          style: const TextStyle(color: PopoTheme.cyan, fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],

          const SizedBox(height: 22),
          const Text(
            'Final Four-Lane Standings',
            style: TextStyle(
              color: Colors.white,
              fontSize: 16,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 12),

          // 1st - 4th Rankings
          ...rankings.map((item) {
            final r = item is Map ? item : {};
            final rank = r['rank'] ?? 1;
            final slot = r['slotNumber'] ?? 1;
            final nick = r['nickname']?.toString() ?? 'Host $slot';
            final score = r['score']?.toString() ?? '0';
            final isWin = r['isWinner'] == true;

            return Container(
              key: Key('pk_4host_rank_$rank'),
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
              decoration: BoxDecoration(
                color: isWin ? const Color(0xFF2B1830) : PopoTheme.surface,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(
                  color: isWin ? PopoTheme.gold : PopoTheme.borderSubtle,
                ),
              ),
              child: Row(
                children: [
                  Container(
                    width: 32,
                    height: 32,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: isWin ? PopoTheme.gold : Colors.white10,
                      shape: BoxShape.circle,
                    ),
                    child: Text(
                      '#$rank',
                      style: TextStyle(
                        color: isWin ? Colors.black : Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 13,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          nick,
                          style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                            fontSize: 14,
                          ),
                        ),
                        Text(
                          'Slot $slot',
                          style: const TextStyle(color: PopoTheme.textSecondary, fontSize: 11),
                        ),
                      ],
                    ),
                  ),
                  Text(
                    '$score pts',
                    style: TextStyle(
                      color: isWin ? PopoTheme.gold : Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                ],
              ),
            );
          }),

          const SizedBox(height: 20),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: PopoTheme.primary,
              padding: const EdgeInsets.symmetric(vertical: 15),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            onPressed: () => Navigator.pop(context),
            child: const Text(
              'Return to Live Room',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
            ),
          ),
        ],
      ),
    );
  }
}
