import 'package:flutter/material.dart';
import '../../theme/popo_theme.dart';
import '../../services/pk/pk_4host_service.dart';
import 'pk_4host_battle_screen.dart';

class Pk4HostLobbyScreen extends StatefulWidget {
  final String? roomNumber;

  const Pk4HostLobbyScreen({super.key, this.roomNumber});

  @override
  State<Pk4HostLobbyScreen> createState() => _Pk4HostLobbyScreenState();
}

class _Pk4HostLobbyScreenState extends State<Pk4HostLobbyScreen> {
  final Pk4HostService _service = Pk4HostService();
  FourHostBattleState? _battle;
  bool _isCreating = true;
  bool _isStarting = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _initBattle();
  }

  Future<void> _initBattle() async {
    setState(() {
      _isCreating = true;
      _error = null;
    });
    final res = await _service.createBattle(roomNumber: widget.roomNumber);
    if (!mounted) return;
    if (res.isSuccess && res.data != null) {
      setState(() {
        _battle = res.data;
        _isCreating = false;
      });
    } else {
      setState(() {
        _error = res.errorMessage;
        _isCreating = false;
      });
    }
  }

  Future<void> _refreshBattle() async {
    if (_battle == null) return;
    final res = await _service.getBattle(_battle!.id);
    if (!mounted) return;
    if (res.isSuccess && res.data != null) {
      setState(() => _battle = res.data);
    }
  }

  Future<void> _promptInviteSlot(int slotNumber) async {
    if (_battle == null) return;
    final controller = TextEditingController();
    final hostId = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: PopoTheme.surface,
        title: Text('Invite Host to Slot $slotNumber', style: const TextStyle(color: Colors.white)),
        content: TextField(
          controller: controller,
          style: const TextStyle(color: Colors.white),
          decoration: const InputDecoration(
            hintText: 'Enter Host ID or Popo ID',
            hintStyle: TextStyle(color: Colors.white38),
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, controller.text.trim()),
            child: const Text('Invite'),
          ),
        ],
      ),
    );

    if (hostId == null || hostId.isEmpty) return;

    final res = await _service.inviteHost(
      battleId: _battle!.id,
      targetHostId: hostId,
      slotNumber: slotNumber,
    );
    if (!mounted) return;

    if (res.isSuccess) {
      await _refreshBattle();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(res.error ?? 'Invite failed'), backgroundColor: Colors.redAccent),
      );
    }
  }

  Future<void> _startBattle() async {
    if (_battle == null || _isStarting) return;
    setState(() => _isStarting = true);

    final res = await _service.startBattle(_battle!.id);
    if (!mounted) return;
    setState(() => _isStarting = false);

    if (res.isSuccess && res.data != null) {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => Pk4HostBattleScreen(
            battleId: res.data!.id,
            initialState: res.data,
          ),
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(res.error ?? 'Failed to start battle'), backgroundColor: Colors.redAccent),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final readyCount = _battle?.participants.where((p) => p.status == 'ready').length ?? 0;

    return Scaffold(
      backgroundColor: PopoTheme.background,
      appBar: AppBar(
        backgroundColor: PopoTheme.background,
        elevation: 0,
        title: const Text(
          '4-Host PK Lobby',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: Colors.white70),
            onPressed: _refreshBattle,
          ),
        ],
      ),
      body: SafeArea(
        child: _isCreating
            ? const Center(child: CircularProgressIndicator(color: PopoTheme.primary))
            : _error != null
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.warning_amber_rounded, color: Colors.amber, size: 48),
                          const SizedBox(height: 12),
                          Text(_error!, textAlign: TextAlign.center, style: const TextStyle(color: Colors.white70)),
                          const SizedBox(height: 16),
                          ElevatedButton(onPressed: _initBattle, child: const Text('Retry')),
                        ],
                      ),
                    ),
                  )
                : Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Text(
                          'Participants Ready: $readyCount / 4',
                          style: const TextStyle(color: PopoTheme.cyan, fontWeight: FontWeight.bold, fontSize: 15),
                        ),
                        const SizedBox(height: 14),
                        Expanded(
                          child: GridView.builder(
                            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 2,
                              crossAxisSpacing: 12,
                              mainAxisSpacing: 12,
                              childAspectRatio: 0.95,
                            ),
                            itemCount: 4,
                            itemBuilder: (ctx, idx) {
                              final slot = idx + 1;
                              final part = _battle?.participants.where((p) => p.slotNumber == slot).firstOrNull;
                              return Container(
                                key: Key('pk_4host_lobby_slot_$slot'),
                                padding: const EdgeInsets.all(14),
                                decoration: BoxDecoration(
                                  color: PopoTheme.surface,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(
                                    color: part?.status == 'ready' ? PopoTheme.cyan : PopoTheme.borderSubtle,
                                  ),
                                ),
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Text(
                                      'Slot $slot',
                                      style: const TextStyle(color: Colors.white54, fontSize: 12, fontWeight: FontWeight.bold),
                                    ),
                                    const SizedBox(height: 10),
                                    if (part != null) ...[
                                      CircleAvatar(
                                        radius: 26,
                                        backgroundColor: PopoTheme.primary.withOpacity(0.3),
                                        child: Text(
                                          part.hostNickname.substring(0, 1).toUpperCase(),
                                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                                        ),
                                      ),
                                      const SizedBox(height: 8),
                                      Text(
                                        part.hostNickname,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        part.status.toUpperCase(),
                                        style: TextStyle(
                                          color: part.status == 'ready' ? Colors.greenAccent : Colors.amber,
                                          fontSize: 11,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ] else ...[
                                      IconButton(
                                        key: Key('pk_4host_invite_slot_$slot'),
                                        onPressed: () => _promptInviteSlot(slot),
                                        icon: const Icon(Icons.person_add_alt_1_rounded, color: PopoTheme.primary, size: 32),
                                      ),
                                      const Text('Invite Host', style: TextStyle(color: Colors.white70, fontSize: 12)),
                                    ],
                                  ],
                                ),
                              );
                            },
                          ),
                        ),
                        ElevatedButton(
                          key: const Key('pk_4host_start_battle_btn'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: readyCount == 4 ? PopoTheme.primary : Colors.white12,
                            padding: const EdgeInsets.symmetric(vertical: 16),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          ),
                          onPressed: readyCount == 4 && !_isStarting ? _startBattle : null,
                          child: Text(
                            _isStarting ? 'Starting Battle...' : 'Start 4-Host Battle ($readyCount/4)',
                            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 16),
                          ),
                        ),
                      ],
                    ),
                  ),
      ),
    );
  }
}
