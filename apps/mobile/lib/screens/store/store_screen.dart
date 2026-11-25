import 'package:flutter/material.dart';
import '../../api/api_config.dart';
import '../../api/services/store_api_service.dart';
import '../../design/design_fixtures.dart';

/// ============================================================================
/// Popo Live — Phase 7 Module 7.9: Complete Virtual Store & Inventory Screen
/// Matches Design Reference 07_09_store.png for Android & iOS.
/// Dynamically loads configurable categories, backend-authoritative item prices,
/// durations, eligibility checks (VIP / Wealth / Shining / Honor), atomic
/// idempotent purchasing, My Inventory, and slot-exclusive Equip / Unequip.
/// ============================================================================
class StoreScreen extends StatefulWidget {
  final String apiBaseUrl;
  final String userId;
  final Map<String, String>? headers;
  final bool previewDemo;
  final bool initialUrdu;
  final String initialTab; // 'store' | 'inventory'

  const StoreScreen({
    super.key,
    required this.apiBaseUrl,
    this.userId = 'user_wallet_demo_701',
    this.headers,
    this.previewDemo = false,
    this.initialUrdu = false,
    this.initialTab = 'store',
  });

  @override
  State<StoreScreen> createState() => _StoreScreenState();
}

class _StoreScreenState extends State<StoreScreen> {
  static const _bgTop = Color(0xFF0E0526);
  static const _bgBottom = Color(0xFF0A031B);
  static const _cardColor = Color(0xFF1A093B);
  static const _neonPink = Color(0xFFFF2E74);
  static const _goldAccent = Color(0xFFFBBF24);

  late bool _isUrdu = widget.initialUrdu;
  late String _mainTab =
      widget.initialTab == 'inventory' ? 'inventory' : 'store';
  String _selectedCategoryId = 'all';
  String _shelfFilter = 'all'; // all | featured | popular | new
  String _searchQuery = '';
  final TextEditingController _searchCtrl = TextEditingController();

  bool _loading = true;
  int _walletCoins = 0;
  List<Map<String, dynamic>> _categories = [];
  List<Map<String, dynamic>> _items = [];
  List<Map<String, dynamic>> _inventoryItems = [];
  List<Map<String, dynamic>> _purchaseHistory = [];
  String? _busyInventoryId;
  String? _statusMessage;

  @override
  void initState() {
    super.initState();
    _loadAll();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  String _qs([Map<String, String>? extra]) {
    final map = <String, String>{};
    if (widget.previewDemo) map['preview'] = 'demo';
    if (extra != null) map.addAll(extra);
    if (map.isEmpty) return '';
    return '?${map.entries.map((e) => '${Uri.encodeQueryComponent(e.key)}=${Uri.encodeQueryComponent(e.value)}').join('&')}';
  }

  String _absAssetUrl(String? raw) {
    if (raw == null || raw.isEmpty) return '';
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    return '${widget.apiBaseUrl}$raw';
  }

  Future<void> _loadAll() async {
    setState(() => _loading = true);
    await Future.wait([_loadCatalog(), _loadInventory()]);
    if (mounted) setState(() => _loading = false);
  }

  Future<void> _loadCatalog() async {
    try {
      if (ApiConfig.useStoreApi) {
        final catsRes = await StoreApiService.instance.fetchCategories();
        final prodsRes = await StoreApiService.instance.fetchProducts(
          category: _selectedCategoryId == 'all' ? null : _selectedCategoryId,
          filter: _shelfFilter == 'all' ? null : _shelfFilter,
          search: _searchQuery.trim().isEmpty ? null : _searchQuery.trim(),
        );

        if (!mounted) return;

        if (catsRes.isSuccess && prodsRes.isSuccess) {
          final rawCats = (catsRes.data is Map && catsRes.data['categories'] is List)
              ? (catsRes.data['categories'] as List)
              : <dynamic>[];
          final rawProds = (prodsRes.data is Map && prodsRes.data['products'] is List)
              ? (prodsRes.data['products'] as List)
              : (prodsRes.data is Map && prodsRes.data['items'] is List)
                  ? (prodsRes.data['items'] as List)
                  : <dynamic>[];

          final mappedCats = [
            {'id': 'all', 'categoryId': 'all', 'name': 'All', 'nameUr': 'تمام'},
            ...rawCats.map<Map<String, dynamic>>((c) {
              final m = c as Map<String, dynamic>;
              final catId = m['categoryId'] ?? m['id'] ?? '';
              return {
                'id': catId,
                'categoryId': catId,
                'name': m['name'] ?? '',
                'nameUr': m['nameUr'] ?? m['name'] ?? '',
                'shortLabel': m['shortLabel'] ?? m['name'] ?? '',
              };
            }),
          ];

          final mappedItems = rawProds.map<Map<String, dynamic>>((p) {
            final m = p as Map<String, dynamic>;
            final coinPrice = (m['coinPrice'] is num)
                ? (m['coinPrice'] as num).toInt()
                : (m['priceCoins'] is num)
                    ? (m['priceCoins'] as num).toInt()
                    : int.tryParse('${m['coinPrice'] ?? 0}') ?? 0;
            return {
              'id': m['itemId'] ?? m['id'] ?? '',
              'itemId': m['itemId'] ?? m['id'] ?? '',
              'productId': m['itemId'] ?? m['id'] ?? '',
              'name': m['name'] ?? '',
              'nameUr': m['nameUr'] ?? m['name'] ?? '',
              'title': m['name'] ?? '',
              'titleUr': m['nameUr'] ?? m['name'] ?? '',
              'category': m['categoryName'] ?? m['categoryId'] ?? '',
              'categoryId': m['categoryId'] ?? '',
              'description': m['description'] ?? '',
              'descriptionUr': m['descriptionUr'] ?? m['description'] ?? '',
              'priceCoins': coinPrice,
              'coinPrice': coinPrice,
              'durationDays': (m['durationValue'] is num) ? (m['durationValue'] as num).toInt() : 30,
              'durationLabel': m['durationLabel'] ?? 'Permanent',
              'durationLabelUr': m['durationLabelUr'] ?? m['durationLabel'] ?? 'مستقل',
              'thumbnailUrl': m['thumbnailUrl'] ?? '',
              'previewImageUrl': m['previewImageUrl'] ?? m['thumbnailUrl'] ?? '',
              'previewUrl': m['previewImageUrl'] ?? m['thumbnailUrl'] ?? '',
              'animationAssetUrl': m['animationAssetUrl'],
              'isHot': m['isPopular'] == true,
              'isFeatured': m['isFeatured'] == true,
              'isAvailable': m['isAvailable'] != false,
              'isOwned': false,
              'userEligibility': m['userEligibility'],
            };
          }).toList();

          setState(() {
            _categories = mappedCats;
            _items = mappedItems;
            _statusMessage = null;
          });
          return;
        } else {
          setState(() {
            _categories = [{'id': 'all', 'categoryId': 'all', 'name': 'All', 'nameUr': 'تمام'}];
            _items = [];
            _statusMessage = prodsRes.error?.message ?? catsRes.error?.message ?? 'Failed to load store catalog';
          });
          return;
        }
      }

      if (DesignFixtures.isError) {
        throw const DesignFixtureException(
          message:
              'Failed to load virtual store items [ERR_STORE_INVENTORY_503]',
        );
      }

      if (!mounted) return;
      final cats = DesignFixtures.storeCategories;
      final storeItems = DesignFixtures.storeItems;

      setState(() {
        _walletCoins = DesignFixtures.currentCoinBalance;
        _categories = [
          {'id': 'all', 'name': 'All', 'nameUr': 'تمام'},
          ...cats.map((c) => {
                'id': c.toLowerCase().replaceAll(' ', '_'),
                'name': c,
                'nameUr': c,
              }),
        ];

        var filtered = storeItems;
        if (_selectedCategoryId != 'all') {
          filtered = filtered
              .where((it) =>
                  it.category.toLowerCase().replaceAll(' ', '_') ==
                  _selectedCategoryId)
              .toList();
        }
        if (_searchQuery.trim().isNotEmpty) {
          final q = _searchQuery.trim().toLowerCase();
          filtered = filtered
              .where((it) =>
                  it.title.toLowerCase().contains(q) ||
                  it.category.toLowerCase().contains(q))
              .toList();
        }

        _items = filtered
            .map((it) => {
                  'itemId': it.id,
                  'title': it.title,
                  'titleUr': it.title,
                  'category': it.category,
                  'description': it.description,
                  'priceCoins': it.priceCoins,
                  'durationDays': it.validityDays,
                  'previewUrl': it.previewImage,
                  'isHot': it.isHot,
                  'isOwned':
                      DesignFixtures.bagItems.any((b) => b.name == it.title),
                })
            .toList();
      });
      return;
    } catch (e) {
      if (mounted) {
        setState(() {
          _statusMessage = e
              .toString()
              .replaceFirst('Exception: ', '')
              .replaceFirst('DesignFixtureException: ', '');
        });
      }
    }
  }

  Future<void> _loadInventory() async {
    try {
      if (ApiConfig.useStoreApi) {
        // 1. Fetch Bag Items from live API
        final bagRes = await StoreApiService.instance.fetchBagItems();
        List<Map<String, dynamic>> loadedBag = [];
        if (bagRes.isSuccess && bagRes.data != null) {
          final rawItems = bagRes.data['items'] ?? bagRes.data['inventory'] ?? [];
          if (rawItems is List) {
            loadedBag = rawItems.map<Map<String, dynamic>>((it) {
              final m = it is Map<String, dynamic> ? it : <String, dynamic>{};
              final itMeta = m['item'] is Map<String, dynamic> ? m['item'] as Map<String, dynamic> : <String, dynamic>{};
              final name = '${m['name'] ?? m['itemName'] ?? itMeta['name'] ?? ''}';
              final nameUr = '${m['nameUr'] ?? m['itemNameUr'] ?? itMeta['nameUr'] ?? name}';
              final cat = '${m['categoryName'] ?? m['category'] ?? itMeta['category'] ?? ''}';
              final slot = '${m['equipSlot'] ?? itMeta['equipSlot'] ?? 'none'}';
              final thumb = '${m['thumbnailUrl'] ?? itMeta['thumbnailUrl'] ?? ''}';
              final prev = '${m['previewImageUrl'] ?? itMeta['previewImageUrl'] ?? thumb}';
              final isEquippable = m['isEquippable'] == true || itMeta['isEquippable'] == true || (slot != 'none');
              return {
                'inventoryId': '${m['inventoryId'] ?? m['id'] ?? ''}',
                'itemId': '${m['itemId'] ?? ''}',
                'name': name,
                'nameUr': nameUr,
                'itemName': name,
                'itemNameUr': nameUr,
                'category': cat,
                'categoryId': '${m['categoryId'] ?? ''}',
                'equipSlot': slot,
                'isEquippable': isEquippable,
                'quantity': (m['quantity'] is num) ? (m['quantity'] as num).toInt() : 1,
                'isEquipped': m['isEquipped'] == true,
                'status': '${m['status'] ?? 'active'}',
                'expiresAt': m['expiresAt'],
                'thumbnailUrl': thumb,
                'item': {
                  'title': name,
                  'category': cat,
                  'previewUrl': prev,
                },
              };
            }).toList();
          }
        }

        // 2. Fetch Purchase History from live API
        List<Map<String, dynamic>> loadedPurchases = [];
        try {
          final historyRes = await StoreApiService.instance.fetchPurchases();
          if (historyRes.isSuccess && historyRes.data != null) {
            final rawHistory = historyRes.data['purchases'] ?? historyRes.data['items'] ?? [];
            if (rawHistory is List) {
              loadedPurchases = rawHistory.map<Map<String, dynamic>>((h) {
                final hm = h as Map<String, dynamic>;
                return {
                  'purchaseId': hm['purchaseId'] ?? hm['id'] ?? '',
                  'itemId': hm['itemId'] ?? hm['productId'] ?? '',
                  'name': hm['itemName'] ?? hm['name'] ?? '',
                  'totalCoins': hm['totalCoins'] ?? hm['paidCoins'] ?? 0,
                  'status': hm['status'] ?? 'completed',
                  'createdAt': hm['createdAt'] ?? '',
                };
              }).toList();
            }
          }
        } catch (_) {}

        if (!mounted) return;
        setState(() {
          _inventoryItems = loadedBag;
          _purchaseHistory = loadedPurchases;
        });
        return;
      }

      if (DesignFixtures.isError) {
        throw const DesignFixtureException(
          message: 'Backpack inventory retrieval failed [ERR_BAG_TIMEOUT]',
        );
      }

      final bagItems = DesignFixtures.bagItems;
      if (!mounted) return;
      setState(() {
        _inventoryItems = bagItems
            .map((b) => {
                  'inventoryId': b.id,
                  'name': b.name,
                  'nameUr': b.name,
                  'itemName': b.name,
                  'itemNameUr': b.name,
                  'category': b.category,
                  'equipSlot': 'profile_frame',
                  'isEquippable': true,
                  'quantity': b.quantity,
                  'isEquipped': b.isEquipped,
                  'expiresInText': b.expiresInText,
                  'item': {
                    'title': b.name,
                    'category': b.category,
                    'previewUrl':
                        'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=200',
                  },
                })
            .toList();
        _purchaseHistory = [];
      });
      return;
    } catch (e) {
      if (mounted) {
        setState(() {
          _statusMessage = e
              .toString()
              .replaceFirst('Exception: ', '')
              .replaceFirst('DesignFixtureException: ', '');
        });
      }
    }
  }

  Future<void> _purchaseItem(Map<String, dynamic> item, bool autoEquip) async {
    final price = (item['priceCoins'] as num?)?.toInt() ?? (item['coinPrice'] as num?)?.toInt() ?? 0;
    final productId = '${item['id'] ?? item['itemId'] ?? item['productId'] ?? ''}';

    if (ApiConfig.useStoreApi) {
      if (_walletCoins < price) {
        setState(() {
          _statusMessage = _isUrdu ? 'ناکافی کوائنز' : 'Insufficient coins balance.';
        });
        return;
      }

      setState(() => _loading = true);
      final idempKey = 'mob_pur_${productId}_${DateTime.now().millisecondsSinceEpoch}';
      try {
        final res = await StoreApiService.instance.buyProduct(
          productId,
          autoEquip: autoEquip,
          idempotencyKey: idempKey,
        );

        if (res.isSuccess && res.data != null) {
          final data = res.data is Map<String, dynamic> ? res.data as Map<String, dynamic> : <String, dynamic>{};
          final wallet = data['wallet'] as Map<String, dynamic>?;
          if (wallet != null && wallet['coins'] is num) {
            _walletCoins = (wallet['coins'] as num).toInt();
          } else {
            _walletCoins = (_walletCoins - price).clamp(0, 999999999);
          }

          if (mounted) {
            setState(() {
              _loading = false;
              _statusMessage = _isUrdu
                  ? 'آئٹم کامیابی سے خریدا اور انوینٹری میں شامل کر دیا گیا!'
                  : 'Purchased cleanly & added to inventory!';
            });
            await _loadAll();
          }
          return;
        } else {
          final errData = res.data is Map<String, dynamic> ? res.data as Map<String, dynamic> : null;
          final errCode = errData?['code'] ?? res.error?.code ?? '';
          final errMsg = errData?['error'] ?? res.error?.message ?? res.message ?? 'Purchase failed.';

          if (mounted) {
            setState(() {
              _loading = false;
              if (errCode == 'INSUFFICIENT_COINS' || res.statusCode == 400 || res.statusCode == 402 || errMsg.toLowerCase().contains('insufficient')) {
                _statusMessage = _isUrdu ? 'ناکافی کوائنز' : 'Insufficient coins balance.';
              } else {
                _statusMessage = errMsg;
              }
            });
          }
          return;
        }
      } catch (e) {
        if (mounted) {
          setState(() {
            _loading = false;
            _statusMessage = e.toString().replaceFirst('Exception: ', '');
          });
        }
        return;
      }
    }

    if (_walletCoins < price) {
      setState(() {
        _statusMessage =
            _isUrdu ? 'ناکافی کوائنز' : 'Insufficient coins balance.';
      });
      return;
    }
    DesignFixtures.deductCoins(price);
    if (mounted) {
      setState(() {
        _statusMessage = _isUrdu
            ? 'آئٹم کامیابی سے خریدا اور انوینٹری میں شامل کر دیا گیا!'
            : 'Purchased cleanly & added to inventory!';
      });
      await _loadAll();
    }
  }

  Future<void> _equipOrUnequip(Map<String, dynamic> inv, bool equip) async {
    final invId = '${inv['inventoryId']}';
    setState(() => _busyInventoryId = invId);
    try {
      if (ApiConfig.useStoreApi) {
        final res = equip
            ? await StoreApiService.instance.equipItem(invId)
            : await StoreApiService.instance.unequipItem(invId);
        if (res.isSuccess) {
          if (mounted) {
            setState(() {
              _statusMessage = equip
                  ? (_isUrdu
                      ? 'آئٹم پروفائل پر فعال کر دیا گیا!'
                      : 'Item equipped!')
                  : (_isUrdu ? 'آئٹم ہٹا دیا گیا!' : 'Item unequipped!');
            });
            await _loadInventory();
          }
          return;
        } else {
          if (mounted) {
            setState(() {
              _statusMessage = res.error?.message ??
                  (equip ? 'Failed to equip item.' : 'Failed to unequip item.');
            });
          }
          return;
        }
      }

      DesignFixtures.toggleEquipBagItem(invId);
      if (mounted) {
        setState(() {
          _statusMessage = equip
              ? (_isUrdu
                  ? 'آئٹم پروفائل پر فعال کر دیا گیا!'
                  : 'Item equipped!')
              : (_isUrdu ? 'آئٹم ہٹا دیا گیا!' : 'Item unequipped!');
        });
        await _loadInventory();
      }
    } finally {
      if (mounted) setState(() => _busyInventoryId = null);
    }
  }

  void _openItemDetailSheet(Map<String, dynamic> item) async {
    Map<String, dynamic> activeItem = Map<String, dynamic>.from(item);
    if (ApiConfig.useStoreApi && (item['itemId'] != null || item['id'] != null)) {
      final pid = (item['itemId'] ?? item['id']).toString();
      final detailRes = await StoreApiService.instance.fetchProductDetail(pid);
      if (detailRes.isSuccess && detailRes.data != null) {
        final dData = detailRes.data is Map
            ? (detailRes.data['product'] ?? detailRes.data['item'] ?? detailRes.data)
            : null;
        if (dData is Map) {
          activeItem.addAll(Map<String, dynamic>.from(dData));
        }
      }
    }
    if (!mounted) return;
    bool previewActive = false;
    bool autoEquip = true;
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: const Color(0xFF190A36),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setSheetState) {
            final currentItem = activeItem;
            final name = _isUrdu && '${currentItem['nameUr'] ?? ''}'.isNotEmpty
                ? '${currentItem['nameUr']}'
                : '${currentItem['name'] ?? currentItem['title'] ?? ''}';
            final desc = _isUrdu && '${currentItem['descriptionUr'] ?? ''}'.isNotEmpty
                ? '${currentItem['descriptionUr']}'
                : '${currentItem['description'] ?? ''}';
            final dur = _isUrdu && '${currentItem['durationLabelUr'] ?? ''}'.isNotEmpty
                ? '${currentItem['durationLabelUr']}'
                : '${currentItem['durationLabel'] ?? 'Permanent'}';
            final coinPrice = int.tryParse('${currentItem['coinPrice'] ?? currentItem['priceCoins'] ?? 0}') ?? 0;
            final elig = currentItem['userEligibility'] as Map<String, dynamic>?;
            final eligible = elig == null || elig['eligible'] == true;
            final thumb =
                previewActive && '${currentItem['animationAssetUrl'] ?? ''}'.isNotEmpty
                    ? _absAssetUrl('${currentItem['animationAssetUrl']}')
                    : _absAssetUrl(
                        '${currentItem['previewImageUrl'] ?? currentItem['previewUrl'] ?? currentItem['thumbnailUrl'] ?? ''}');

            return Directionality(
              textDirection: _isUrdu ? TextDirection.rtl : TextDirection.ltr,
              child: Padding(
                padding: EdgeInsets.fromLTRB(
                    20, 18, 20, MediaQuery.of(ctx).viewInsets.bottom + 24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: Container(
                        width: 44,
                        height: 4,
                        decoration: BoxDecoration(
                            color: Colors.white24,
                            borderRadius: BorderRadius.circular(4)),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Container(
                      height: 150,
                      decoration: BoxDecoration(
                        color: const Color(0xFF100425),
                        borderRadius: BorderRadius.circular(22),
                        border: Border.all(
                            color: previewActive ? _neonPink : Colors.white12,
                            width: 1.5),
                      ),
                      child: Center(
                        child: thumb.isNotEmpty
                            ? Image.network(thumb,
                                width: 110, height: 110, fit: BoxFit.contain)
                            : const Icon(Icons.auto_awesome,
                                color: _neonPink, size: 54),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Center(
                      child: TextButton.icon(
                        onPressed: () =>
                            setSheetState(() => previewActive = !previewActive),
                        icon: Icon(
                            previewActive
                                ? Icons.pause_circle
                                : Icons.play_circle,
                            color: _neonPink,
                            size: 18),
                        label: Text(
                          previewActive
                              ? (_isUrdu
                                  ? 'مفت پریویو روکیں'
                                  : 'Stop Free Preview')
                              : (_isUrdu
                                  ? 'مفت پریویو دیکھیں (0 سکے)'
                                  : 'Preview Effect (0 Coins)'),
                          style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w700,
                              fontSize: 12),
                        ),
                      ),
                    ),
                    Text(name,
                        style: const TextStyle(
                            color: Colors.white,
                            fontSize: 19,
                            fontWeight: FontWeight.w900)),
                    const SizedBox(height: 4),
                    Text(desc,
                        style: const TextStyle(
                            color: Colors.white70, fontSize: 12.5)),
                    const SizedBox(height: 12),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            const Icon(Icons.monetization_on_rounded,
                                color: _goldAccent, size: 18),
                            const SizedBox(width: 5),
                            Text('$coinPrice Coins',
                                style: const TextStyle(
                                    color: _goldAccent,
                                    fontWeight: FontWeight.w900,
                                    fontSize: 15)),
                          ],
                        ),
                        Text(dur,
                            style: const TextStyle(
                                color: Colors.cyanAccent,
                                fontWeight: FontWeight.w700,
                                fontSize: 12)),
                      ],
                    ),
                    if (!eligible &&
                        elig['reasons'] is List &&
                        (elig['reasons'] as List).isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Text(
                        '${(elig['reasons'] as List).first}',
                        style: const TextStyle(
                            color: Colors.redAccent,
                            fontWeight: FontWeight.w700,
                            fontSize: 12),
                      ),
                    ],
                    if (item['isEquippable'] == true &&
                        '${item['equipSlot']}' != 'none') ...[
                      const SizedBox(height: 8),
                      CheckboxListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        activeColor: _neonPink,
                        value: autoEquip,
                        onChanged: (v) =>
                            setSheetState(() => autoEquip = v ?? true),
                        title: Text(
                          _isUrdu
                              ? 'خریدنے کے بعد فوراً فعال کریں'
                              : 'Equip automatically after purchase',
                          style: const TextStyle(
                              color: Colors.white70, fontSize: 12),
                        ),
                      ),
                    ],
                    const SizedBox(height: 12),
                    ElevatedButton(
                      onPressed: (!eligible || _walletCoins < coinPrice || _loading)
                          ? null
                          : () async {
                              Navigator.of(ctx).pop();
                              await _purchaseItem(item, autoEquip);
                            },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: _neonPink,
                        disabledBackgroundColor: Colors.white12,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(18)),
                      ),
                      child: Text(
                        _walletCoins < coinPrice
                            ? (_isUrdu ? 'ناکافی سکے' : 'Insufficient Coins')
                            : (_isUrdu
                                ? '$coinPrice سکوں میں خریدیں'
                                : 'Purchase • $coinPrice Coins'),
                        style: const TextStyle(
                            color: Colors.white, fontWeight: FontWeight.w900),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: _isUrdu ? TextDirection.rtl : TextDirection.ltr,
      child: Scaffold(
        backgroundColor: _bgTop,
        body: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              colors: [_bgTop, _bgBottom],
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
            ),
          ),
          child: SafeArea(
            child: Column(
              children: [
                _buildHeader(),
                _buildBalanceAndModeSwitch(),
                if (_statusMessage != null)
                  Container(
                    margin:
                        const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                    padding:
                        const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    decoration: BoxDecoration(
                      color: _neonPink.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: _neonPink.withOpacity(0.5)),
                    ),
                    child: Text(_statusMessage!,
                        style:
                            const TextStyle(color: Colors.white, fontSize: 12)),
                  ),
                Expanded(
                  child: _loading
                      ? const Center(
                          child: CircularProgressIndicator(color: _neonPink))
                      : _mainTab == 'inventory'
                          ? _buildInventoryBody()
                          : _buildStoreBody(),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              IconButton(
                onPressed: () => Navigator.of(context).pop(),
                icon: const Icon(Icons.arrow_back_ios_new_rounded,
                    color: Colors.white, size: 19),
              ),
              Text(
                _isUrdu ? 'پوپو لائیو اسٹور' : 'Store',
                style: const TextStyle(
                    color: Colors.white,
                    fontSize: 21,
                    fontWeight: FontWeight.w900),
              ),
            ],
          ),
          Row(
            children: [
              TextButton.icon(
                onPressed: () => setState(() => _isUrdu = !_isUrdu),
                icon: const Icon(Icons.language_rounded,
                    color: _neonPink, size: 17),
                label: Text(_isUrdu ? 'EN' : 'اردو',
                    style: const TextStyle(
                        color: Colors.white, fontWeight: FontWeight.w700)),
              ),
              GestureDetector(
                onTap: () => setState(() =>
                    _mainTab = _mainTab == 'store' ? 'inventory' : 'store'),
                child: Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: _mainTab == 'inventory' ? _neonPink : Colors.white10,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    _isUrdu
                        ? 'انوینٹری'
                        : 'Inventory (${_inventoryItems.where((i) => i['status'] == 'active').length})',
                    style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
                        fontSize: 12),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildBalanceAndModeSwitch() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: _cardColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.purpleAccent.withOpacity(0.25)),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              const Icon(Icons.monetization_on_rounded,
                  color: _goldAccent, size: 22),
              const SizedBox(width: 8),
              Text(
                '$_walletCoins Coins',
                style: const TextStyle(
                    color: _goldAccent,
                    fontWeight: FontWeight.w900,
                    fontSize: 16),
              ),
            ],
          ),
          Row(
            children: [
              _pillButton(_isUrdu ? 'اسٹور' : 'Store', _mainTab == 'store',
                  () => setState(() => _mainTab = 'store')),
              const SizedBox(width: 6),
              _pillButton(
                  _isUrdu ? 'انوینٹری' : 'My Inventory',
                  _mainTab == 'inventory',
                  () => setState(() => _mainTab = 'inventory')),
            ],
          ),
        ],
      ),
    );
  }

  Widget _pillButton(String label, bool active, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: active ? _neonPink : Colors.white10,
          borderRadius: BorderRadius.circular(18),
        ),
        child: Text(label,
            style: const TextStyle(
                color: Colors.white,
                fontSize: 11.5,
                fontWeight: FontWeight.w800)),
      ),
    );
  }

  Widget _buildStoreBody() {
    return RefreshIndicator(
      color: _neonPink,
      onRefresh: _loadAll,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(14, 8, 14, 24),
        children: [
          // Search Bar
          TextField(
            controller: _searchCtrl,
            style: const TextStyle(color: Colors.white, fontSize: 13),
            decoration: InputDecoration(
              hintText:
                  _isUrdu ? 'آئٹمز تلاش کریں...' : 'Search store items...',
              hintStyle: const TextStyle(color: Colors.white38, fontSize: 13),
              prefixIcon:
                  const Icon(Icons.search_rounded, color: Colors.white54),
              filled: true,
              fillColor: _cardColor,
              contentPadding: const EdgeInsets.symmetric(vertical: 10),
              border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide.none),
            ),
            onSubmitted: (val) {
              _searchQuery = val;
              _loadCatalog();
            },
            onChanged: (val) {
              _searchQuery = val;
              _loadCatalog();
            },
          ),
          const SizedBox(height: 10),
          // Dynamic Backend Category Strip
          SizedBox(
            height: 36,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                _catChip('all', _isUrdu ? 'سب' : 'All'),
                ..._categories.map((cat) {
                  final label = _isUrdu
                      ? '${cat['shortLabelUr'] ?? cat['nameUr']}'
                      : '${cat['shortLabel'] ?? cat['name']}';
                  return _catChip('${cat['categoryId']}', label);
                }),
              ],
            ),
          ),
          const SizedBox(height: 12),
          // Shelf filter row
          Row(
            children: [
              _shelfChip('all', _isUrdu ? 'تمام' : 'All'),
              _shelfChip('featured', _isUrdu ? 'نمایاں' : 'Featured'),
              _shelfChip('popular', _isUrdu ? 'مقبول' : 'Popular'),
              _shelfChip('new', _isUrdu ? 'نئے' : 'New'),
            ],
          ),
          const SizedBox(height: 12),
          // 2-Column Store Item Grid
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 0.78,
            ),
            itemCount: _items.length,
            itemBuilder: (_, idx) {
              final item = _items[idx];
              final name = _isUrdu && '${item['nameUr'] ?? ''}'.isNotEmpty
                  ? '${item['nameUr']}'
                  : '${item['name']}';
              final imgUrl = _absAssetUrl('${item['thumbnailUrl']}');
              final price = item['coinPrice'] ?? 0;

              return GestureDetector(
                onTap: () => _openItemDetailSheet(item),
                child: Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: _cardColor,
                    borderRadius: BorderRadius.circular(22),
                    border: Border.all(
                        color: Colors.purpleAccent.withOpacity(0.25)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Expanded(
                        child: Container(
                          decoration: BoxDecoration(
                            color: const Color(0xFF100425),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: Center(
                            child: imgUrl.isNotEmpty
                                ? Image.network(imgUrl,
                                    width: 78, height: 78, fit: BoxFit.contain)
                                : const Icon(Icons.auto_awesome,
                                    color: _neonPink, size: 42),
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.w800,
                            fontSize: 13),
                      ),
                      const SizedBox(height: 4),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(Icons.monetization_on_rounded,
                              color: _goldAccent, size: 15),
                          const SizedBox(width: 4),
                          Text('$price',
                              style: const TextStyle(
                                  color: _goldAccent,
                                  fontWeight: FontWeight.w900,
                                  fontSize: 14)),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _catChip(String id, String label) {
    final active = _selectedCategoryId == id;
    return GestureDetector(
      onTap: () {
        setState(() => _selectedCategoryId = id);
        _loadCatalog();
      },
      child: Container(
        margin: const EdgeInsets.only(right: 8),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 7),
        decoration: BoxDecoration(
          gradient: active
              ? const LinearGradient(colors: [_neonPink, Color(0xFFEC4899)])
              : null,
          color: active ? null : Colors.white10,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Text(label,
            style: const TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.w800,
                fontSize: 12)),
      ),
    );
  }

  Widget _shelfChip(String id, String label) {
    final active = _shelfFilter == id;
    return GestureDetector(
      onTap: () {
        setState(() => _shelfFilter = id);
        _loadCatalog();
      },
      child: Container(
        margin: const EdgeInsets.only(right: 8),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: active ? _neonPink.withOpacity(0.22) : Colors.transparent,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: active ? _neonPink : Colors.white12),
        ),
        child: Text(label,
            style: const TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.w700,
                fontSize: 11)),
      ),
    );
  }

  Widget _buildInventoryBody() {
    if (_inventoryItems.isEmpty && _purchaseHistory.isEmpty) {
      return Center(
        child: Text(
          _isUrdu ? 'انوینٹری خالی ہے' : 'Your inventory is empty.',
          style: const TextStyle(color: Colors.white60, fontSize: 14),
        ),
      );
    }

    return RefreshIndicator(
      color: _neonPink,
      onRefresh: _loadAll,
      child: ListView.builder(
        padding: const EdgeInsets.all(14),
        itemCount: _inventoryItems.length,
        itemBuilder: (_, idx) {
          final inv = _inventoryItems[idx];
          final active = inv['status'] == 'active';
          final equipped = inv['isEquipped'] == true;
          final busy = _busyInventoryId == inv['inventoryId'];
          final name = _isUrdu && '${inv['itemNameUr'] ?? ''}'.isNotEmpty
              ? '${inv['itemNameUr']}'
              : '${inv['itemName']}';
          final imgUrl = _absAssetUrl('${inv['thumbnailUrl']}');

          return Container(
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: _cardColor,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                  color: equipped && active ? _neonPink : Colors.white12),
            ),
            child: Row(
              children: [
                Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(
                      color: const Color(0xFF100425),
                      borderRadius: BorderRadius.circular(14)),
                  child: imgUrl.isNotEmpty
                      ? Image.network(imgUrl, fit: BoxFit.contain)
                      : const Icon(Icons.layers, color: _neonPink),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(name,
                          style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w800,
                              fontSize: 14)),
                      Text(
                        '${inv['status']} • ${inv['equipSlot']} • Qty ${inv['quantity']}',
                        style: const TextStyle(
                            color: Colors.white54, fontSize: 11),
                      ),
                    ],
                  ),
                ),
                if (active &&
                    inv['isEquippable'] == true &&
                    '${inv['equipSlot']}' != 'none')
                  ElevatedButton(
                    onPressed:
                        busy ? null : () => _equipOrUnequip(inv, !equipped),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: equipped ? Colors.white12 : _neonPink,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 14, vertical: 8),
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14)),
                    ),
                    child: Text(
                      busy
                          ? '...'
                          : (equipped
                              ? (_isUrdu ? 'ہٹائیں' : 'Unequip')
                              : (_isUrdu ? 'فعال' : 'Equip')),
                      style: const TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.w800),
                    ),
                  ),
              ],
            ),
          );
        },
      ),
    );
  }
}
