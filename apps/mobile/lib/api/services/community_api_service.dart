import '../api_client.dart';
import '../api_response.dart';

/// Popo Live — Phase 7 (P7-P10)
/// Mobile API Service for Community Module (Fan Club, Guardian, Invite, Honor/Level, Poster, Watch History)
class CommunityApiService {
  CommunityApiService._();
  static final CommunityApiService instance = CommunityApiService._();

  final ApiClient _client = ApiClient.instance;

  /// Fetches list of all fan clubs
  Future<ApiResponse<dynamic>> fetchFanClubs({String? search}) async {
    final path = search != null && search.isNotEmpty
        ? '/api/community/fan-clubs?search=${Uri.encodeComponent(search)}'
        : '/api/community/fan-clubs';
    return _client.get(path);
  }

  /// Fetches caller's joined fan clubs and primary badge
  Future<ApiResponse<dynamic>> fetchMyFanClubs() async {
    return _client.get('/api/community/fan-clubs/me');
  }

  /// Fetches fan club header and overview
  Future<ApiResponse<dynamic>> fetchFanClubDetail(String clubId) async {
    return _client.get('/api/community/fan-clubs/$clubId');
  }

  /// Joins a broadcaster fan club (enforces Age 18+ and unique membership)
  Future<ApiResponse<dynamic>> joinFanClub(String clubId) async {
    return _client.post('/api/community/fan-clubs/$clubId/join');
  }

  /// Leaves a broadcaster fan club
  Future<ApiResponse<dynamic>> leaveFanClub(String clubId) async {
    return _client.delete('/api/community/fan-clubs/$clubId/leave');
  }

  /// Fetches members list of a fan club
  Future<ApiResponse<dynamic>> fetchFanClubMembers(
    String clubId, {
    int limit = 20,
    int offset = 0,
  }) async {
    final uri = Uri(
      path: '/api/community/fan-clubs/$clubId/members',
      queryParameters: {
        'limit': limit.toString(),
        'offset': offset.toString(),
      },
    );
    return _client.get(uri.toString());
  }

  /// Fetches active guardians for a broadcaster / host
  Future<ApiResponse<dynamic>> fetchGuardians(String hostId) async {
    return _client.get('/api/community/guardians/$hostId');
  }

  /// Purchases a Guardian contract atomically using coin balance
  Future<ApiResponse<dynamic>> becomeGuardian(
    String hostId, {
    String tier = 'guardian_angel',
    String? idempotencyKey,
  }) async {
    final headers = <String, String>{};
    if (idempotencyKey != null) {
      headers['x-idempotency-key'] = idempotencyKey;
    }
    return _client.post(
      '/api/community/guardians/become',
      body: {
        'hostId': hostId,
        'tier': tier,
        'idempotencyKey': idempotencyKey,
      },
      headers: headers,
    );
  }

  /// Fetches caller's guardians overview (guardians, protecting, pending)
  Future<ApiResponse<dynamic>> fetchMyGuardians() async {
    return _client.get('/api/community/guardians/me');
  }

  /// Fetches guardian benefits catalog
  Future<ApiResponse<dynamic>> fetchGuardianBenefits() async {
    return _client.get('/api/community/guardians/benefits');
  }

  /// Fetches caller's unique referral invite code and stats
  Future<ApiResponse<dynamic>> fetchInviteCode() async {
    return _client.get('/api/community/invite/code');
  }

  /// Fetches invite share payload with text, link and QR placeholder
  Future<ApiResponse<dynamic>> fetchInviteSharePayload() async {
    return _client.post('/api/community/invite/share');
  }

  /// Fetches list of people invited by the caller
  Future<ApiResponse<dynamic>> fetchInvitedPeople() async {
    return _client.get('/api/community/invite/people');
  }

  /// Validates an invite code (read-only)
  Future<ApiResponse<dynamic>> validateInviteCode(String code) async {
    return _client.post(
      '/api/community/invite/validate',
      body: {'code': code},
    );
  }

  /// Accepts an invite code, binding caller to inviter
  Future<ApiResponse<dynamic>> acceptInvite(String code) async {
    return _client.post(
      '/api/community/invite/accept',
      body: {'code': code},
    );
  }

  /// Fetches caller's full invite history
  Future<ApiResponse<dynamic>> fetchInviteHistory() async {
    return _client.get('/api/community/invite/history');
  }

  /// Fetches derived Honor Level bars from backend (wealth, shining, honor)
  Future<ApiResponse<dynamic>> fetchHonorLevels(String userId) async {
    return _client.get('/api/community/honor/$userId');
  }

  /// Fetches Level screen data (reuses honor data)
  Future<ApiResponse<dynamic>> fetchLevelData(String userId) async {
    return _client.get('/api/community/level/$userId');
  }

  /// Fetches shareable achievement poster payload for card preview
  Future<ApiResponse<dynamic>> fetchPosterPayload() async {
    return _client.get('/api/community/poster/me');
  }

  /// Fetches authoritative medal catalog from PostgreSQL (popolive.medal_catalog)
  Future<ApiResponse<dynamic>> fetchMedalCatalog() async {
    return _client.get('/api/medals/catalog');
  }

  /// Fetches read-only medal wall for current user (popolive.user_medals)
  Future<ApiResponse<dynamic>> fetchMedalsMe() async {
    return _client.get('/api/medals/me');
  }

  /// Fetches user medals for public profile viewing
  Future<ApiResponse<dynamic>> fetchUserMedals(String userId) async {
    return _client.get('/api/medals/user/$userId');
  }

  /// Fetches user's watch history (read-only from live_room_history, paginated)
  Future<ApiResponse<dynamic>> fetchWatchHistory({
    int page = 1,
    int limit = 20,
  }) async {
    final uri = Uri(
      path: '/api/community/watch-history',
      queryParameters: {
        'page': page.toString(),
        'limit': limit.toString(),
      },
    );
    return _client.get(uri.toString());
  }

  /// Generates genuine achievement poster PNG
  Future<ApiResponse<dynamic>> generatePoster([Map<String, dynamic>? data]) async {
    return _client.post('/api/community/poster/generate', body: data ?? {});
  }

  /// Records watch history event
  Future<ApiResponse<dynamic>> recordWatchHistory({
    required String roomId,
    int? durationSeconds,
    String? title,
    String? coverUrl,
  }) async {
    return _client.post('/api/community/watch-history', body: {
      'roomId': roomId,
      if (durationSeconds != null) 'durationSeconds': durationSeconds,
      if (title != null) 'title': title,
      if (coverUrl != null) 'coverUrl': coverUrl,
    });
  }

  /// Fetches daily host tasks and caller's progress from PostgreSQL
  Future<ApiResponse<dynamic>> fetchDailyTasks() async {
    return _client.get('/api/community/tasks');
  }

  /// Claims task reward points atomically
  Future<ApiResponse<dynamic>> claimTaskReward(String taskId) async {
    return _client.post('/api/community/tasks/$taskId/claim');
  }

  /// Updates task progress
  Future<ApiResponse<dynamic>> updateTaskProgress(
    String taskId, {
    int? increment,
    int? absoluteProgress,
  }) async {
    return _client.post(
      '/api/community/tasks/$taskId/progress',
      body: {
        if (increment != null) 'increment': increment,
        if (absoluteProgress != null) 'absoluteProgress': absoluteProgress,
      },
    );
  }

  /// Fetches creator rankings (host, wealth, popularity, events)
  Future<ApiResponse<dynamic>> fetchRankings({
    String category = 'host',
    String period = 'daily',
    int page = 1,
    int limit = 20,
  }) async {
    final uri = Uri(
      path: '/api/community/rankings',
      queryParameters: {
        'category': category,
        'period': period,
        'page': page.toString(),
        'limit': limit.toString(),
      },
    );
    return _client.get(uri.toString());
  }

  // ===========================================================================
  // STREAMER CENTER & BUILDER CENTER (B10 Prompt 5)
  // ===========================================================================

  /// Fetches streamer task level and tier progression
  Future<ApiResponse<dynamic>> fetchStreamerLevel() async {
    return _client.get('/api/streamer/level');
  }

  /// Fetches new host starter pack
  Future<ApiResponse<dynamic>> fetchStarterPack() async {
    return _client.get('/api/streamer/starter-pack');
  }

  /// Claims new host starter pack
  Future<ApiResponse<dynamic>> claimStarterPack() async {
    return _client.post('/api/streamer/starter-pack');
  }

  /// Fetches host earning identity (KYC status)
  Future<ApiResponse<dynamic>> fetchEarningIdentity() async {
    return _client.get('/api/streamer/identity');
  }

  /// Submits host earning identity (KYC)
  Future<ApiResponse<dynamic>> submitEarningIdentity(Map<String, dynamic> data) async {
    return _client.post('/api/streamer/identity', body: data);
  }

  /// Fetches streamer broadcasting earnings history
  Future<ApiResponse<dynamic>> fetchStreamerEarnings({int page = 1, int limit = 20}) async {
    final uri = Uri(
      path: '/api/streamer/earnings',
      queryParameters: {'page': page.toString(), 'limit': limit.toString()},
    );
    return _client.get(uri.toString());
  }

  /// Fetches go-live studio eligibility
  Future<ApiResponse<dynamic>> fetchGoLiveEligibility() async {
    return _client.get('/api/streamer/go-live-eligibility');
  }

  /// Fetches builder agency info
  Future<ApiResponse<dynamic>> fetchBuilderAgency() async {
    return _client.get('/api/builder/agency');
  }

  /// Fetches agency members roster
  Future<ApiResponse<dynamic>> fetchAgencyMembers({String? agencyId}) async {
    final uri = Uri(
      path: '/api/builder/agency/members',
      queryParameters: agencyId != null ? {'agencyId': agencyId} : null,
    );
    return _client.get(uri.toString());
  }

  /// Adds an agency member host
  Future<ApiResponse<dynamic>> addAgencyMember(String hostUserId, {String? agencyId}) async {
    return _client.post(
      '/api/builder/agency/members',
      body: {
        'hostUserId': hostUserId,
        if (agencyId != null) 'agencyId': agencyId,
      },
    );
  }

  /// Removes an agency member
  Future<ApiResponse<dynamic>> removeAgencyMember(String memberIdOrUserId, {String? agencyId}) async {
    final uri = Uri(
      path: '/api/builder/agency/members/$memberIdOrUserId',
      queryParameters: agencyId != null ? {'agencyId': agencyId} : null,
    );
    return _client.delete(uri.toString());
  }

  /// Fetches coin seller information
  Future<ApiResponse<dynamic>> fetchCoinSeller() async {
    return _client.get('/api/builder/coin-seller');
  }

  /// Assigns agency coin seller
  Future<ApiResponse<dynamic>> assignCoinSeller(String targetUserId, {String? agencyId}) async {
    return _client.post(
      '/api/builder/coin-seller/assign',
      body: {
        'targetUserId': targetUserId,
        if (agencyId != null) 'agencyId': agencyId,
      },
    );
  }

  /// Fetches withdrawal history
  Future<ApiResponse<dynamic>> fetchWithdrawalHistory({int page = 1, int limit = 20}) async {
    final uri = Uri(
      path: '/api/builder/withdrawal/history',
      queryParameters: {'page': page.toString(), 'limit': limit.toString()},
    );
    return _client.get(uri.toString());
  }

  /// Requests a coin withdrawal (recorded as pending in PostgreSQL)
  Future<ApiResponse<dynamic>> requestWithdrawal(
    int amount, {
    String? payoutMethodId,
    String? idempotencyKey,
  }) async {
    return _client.post(
      '/api/builder/withdrawal',
      body: {
        'amount': amount,
        if (payoutMethodId != null) 'payoutMethodId': payoutMethodId,
        if (idempotencyKey != null) 'idempotencyKey': idempotencyKey,
      },
      headers: idempotencyKey != null ? {'x-idempotency-key': idempotencyKey} : null,
    );
  }

  // =========================================================================
  // Phase B10 Prompt 6: Help, Settings, Block List, Close Account
  // =========================================================================

  /// Fetches help topics and FAQs
  Future<ApiResponse<dynamic>> fetchHelpTopics() async {
    return _client.get('/api/help/topics');
  }

  /// Fetches authenticated user's support tickets
  Future<ApiResponse<dynamic>> fetchUserTickets() async {
    return _client.get('/api/help/tickets');
  }

  /// Fetches ticket details with messages
  Future<ApiResponse<dynamic>> fetchTicketDetail(String ticketId) async {
    return _client.get('/api/help/tickets/$ticketId');
  }

  /// Submits a new support ticket
  Future<ApiResponse<dynamic>> createSupportTicket({
    required String subject,
    required String description,
    required String category,
    String? fullName,
    String? email,
    String? attachmentUrl,
  }) async {
    return _client.post(
      '/api/help/tickets',
      body: {
        'subject': subject,
        'description': description,
        'category': category,
        if (fullName != null) 'fullName': fullName,
        if (email != null) 'email': email,
        if (attachmentUrl != null) 'attachmentUrl': attachmentUrl,
      },
    );
  }

  /// Sends a message/reply to an existing support ticket
  Future<ApiResponse<dynamic>> sendTicketMessage(
    String ticketId, {
    required String message,
    String? attachmentUrl,
  }) async {
    return _client.post(
      '/api/help/tickets/$ticketId/messages',
      body: {
        'message': message,
        if (attachmentUrl != null) 'attachmentUrl': attachmentUrl,
      },
    );
  }

  /// Fetches authenticated user settings
  Future<ApiResponse<dynamic>> fetchUserSettings() async {
    return _client.get('/api/settings');
  }

  /// Updates authenticated user settings
  Future<ApiResponse<dynamic>> updateUserSettings({
    String? language,
    String? theme,
    String? streamQuality,
    Map<String, dynamic>? notifications,
    Map<String, dynamic>? privacy,
  }) async {
    return _client.patch(
      '/api/settings',
      body: {
        if (language != null) 'language': language,
        if (theme != null) 'theme': theme,
        if (streamQuality != null) 'streamQuality': streamQuality,
        if (notifications != null) 'notifications': notifications,
        if (privacy != null) 'privacy': privacy,
      },
    );
  }

  /// Fetches blocked users blacklist
  Future<ApiResponse<dynamic>> fetchBlockedUsers({int page = 1, int limit = 20}) async {
    final uri = Uri(
      path: '/api/users/me/blacklist',
      queryParameters: {'page': page.toString(), 'limit': limit.toString()},
    );
    return _client.get(uri.toString());
  }

  /// Blocks a target user
  Future<ApiResponse<dynamic>> blockUser(String userId) async {
    return _client.post('/api/users/$userId/block');
  }

  /// Unblocks a target user
  Future<ApiResponse<dynamic>> unblockUser(String userId) async {
    return _client.delete('/api/users/$userId/block');
  }

  /// Fetches account closure status
  Future<ApiResponse<dynamic>> fetchAccountClosureStatus() async {
    return _client.get('/api/account/closure/status');
  }

  /// Submits account closure (soft-deletes user and revokes sessions)
  Future<ApiResponse<dynamic>> closeAccount({String? reason}) async {
    return _client.post(
      '/api/account/closure',
      body: {
        if (reason != null) 'reason': reason,
      },
    );
  }
}
