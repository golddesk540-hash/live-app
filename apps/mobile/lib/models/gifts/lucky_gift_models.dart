/// Popo Live — Lucky Gift Models
/// Phase S5 Full Parity — Lucky / Random Gifts
library;

class LuckyGiftItemModel {
  final String giftId;
  final String giftName;
  final String luckyType;
  final int coinPrice;
  final bool isActive;
  final double minMultiplier;
  final double maxMultiplier;
  final int maxReturnCoins;
  final double hostSharePercent;
  final String description;
  final String iconUrl;

  const LuckyGiftItemModel({
    required this.giftId,
    required this.giftName,
    required this.luckyType,
    required this.coinPrice,
    required this.isActive,
    required this.minMultiplier,
    required this.maxMultiplier,
    required this.maxReturnCoins,
    required this.hostSharePercent,
    required this.description,
    required this.iconUrl,
  });

  factory LuckyGiftItemModel.fromJson(Map<String, dynamic> json) {
    return LuckyGiftItemModel(
      giftId: json['giftId']?.toString() ?? json['gift_id']?.toString() ?? '',
      giftName: json['giftName']?.toString() ?? json['gift_name']?.toString() ?? '',
      luckyType: json['luckyType']?.toString() ?? json['lucky_type']?.toString() ?? 'box',
      coinPrice: (json['coinPrice'] ?? json['coin_price'] ?? 0) is num
          ? (json['coinPrice'] ?? json['coin_price'] ?? 0).toInt()
          : int.tryParse(json['coinPrice']?.toString() ?? json['coin_price']?.toString() ?? '0') ?? 0,
      isActive: json['isActive'] ?? json['is_active'] ?? true,
      minMultiplier: (json['minMultiplier'] ?? json['min_return_multiplier'] ?? 0.0) is num
          ? (json['minMultiplier'] ?? json['min_return_multiplier'] ?? 0.0).toDouble()
          : double.tryParse(json['minMultiplier']?.toString() ?? json['min_return_multiplier']?.toString() ?? '0.0') ?? 0.0,
      maxMultiplier: (json['maxMultiplier'] ?? json['max_return_multiplier'] ?? 100.0) is num
          ? (json['maxMultiplier'] ?? json['max_return_multiplier'] ?? 100.0).toDouble()
          : double.tryParse(json['maxMultiplier']?.toString() ?? json['max_return_multiplier']?.toString() ?? '100.0') ?? 100.0,
      maxReturnCoins: (json['maxReturnCoins'] ?? json['max_return_coins'] ?? 0) is num
          ? (json['maxReturnCoins'] ?? json['max_return_coins'] ?? 0).toInt()
          : int.tryParse(json['maxReturnCoins']?.toString() ?? json['max_return_coins']?.toString() ?? '0') ?? 0,
      hostSharePercent: (json['hostSharePercent'] ?? json['host_points_share_percent'] ?? 70.0) is num
          ? (json['hostSharePercent'] ?? json['host_points_share_percent'] ?? 70.0).toDouble()
          : double.tryParse(json['hostSharePercent']?.toString() ?? json['host_points_share_percent']?.toString() ?? '70.0') ?? 70.0,
      description: json['description']?.toString() ?? '',
      iconUrl: json['iconUrl']?.toString() ?? json['icon_url']?.toString() ?? '',
    );
  }
}

class LuckyGiftRollResultModel {
  final String rollId;
  final String giftId;
  final String giftName;
  final int coinSpend;
  final double multiplier;
  final int rewardCoins;
  final bool isWin;
  final bool isJackpot;
  final String displayLabel;
  final int senderNewBalance;
  final int hostPointsEarned;
  final int netSpendCoins;
  final bool isDuplicate;

  const LuckyGiftRollResultModel({
    required this.rollId,
    required this.giftId,
    required this.giftName,
    required this.coinSpend,
    required this.multiplier,
    required this.rewardCoins,
    required this.isWin,
    required this.isJackpot,
    required this.displayLabel,
    required this.senderNewBalance,
    required this.hostPointsEarned,
    required this.netSpendCoins,
    this.isDuplicate = false,
  });

  factory LuckyGiftRollResultModel.fromJson(Map<String, dynamic> json) {
    return LuckyGiftRollResultModel(
      rollId: json['rollId']?.toString() ?? json['roll_id']?.toString() ?? '',
      giftId: json['giftId']?.toString() ?? json['gift_id']?.toString() ?? '',
      giftName: json['giftName']?.toString() ?? json['gift_name']?.toString() ?? '',
      coinSpend: (json['coinSpend'] ?? json['coin_spend'] ?? 0) as int,
      multiplier: (json['multiplier'] ?? 0.0) is num
          ? (json['multiplier'] ?? 0.0).toDouble()
          : double.tryParse(json['multiplier']?.toString() ?? '0.0') ?? 0.0,
      rewardCoins: (json['rewardCoins'] ?? json['reward_coins'] ?? 0) as int,
      isWin: json['isWin'] ?? json['is_win'] ?? false,
      isJackpot: json['isJackpot'] ?? json['is_jackpot'] ?? false,
      displayLabel: json['displayLabel']?.toString() ?? json['display_label']?.toString() ?? '',
      senderNewBalance: (json['senderNewBalance'] ?? json['sender_new_balance'] ?? 0) as int,
      hostPointsEarned: (json['hostPointsEarned'] ?? json['host_points_earned'] ?? 0) as int,
      netSpendCoins: (json['netSpendCoins'] ?? json['net_spend_coins'] ?? 0) as int,
      isDuplicate: json['isDuplicate'] ?? json['is_duplicate'] ?? false,
    );
  }
}
