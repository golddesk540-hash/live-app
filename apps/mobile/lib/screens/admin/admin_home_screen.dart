import 'package:flutter/material.dart';
import '../../theme/popo_theme.dart';

/// Popo Live — Module 10.1 & 10.2 Admin Home, Roles, User and Host Admin
/// Strictly frontend demo values and local UI state.
/// No backend services, real admin authentication, or real role authorization.
class AdminHomeScreen extends StatefulWidget {
  const AdminHomeScreen({super.key});

  @override
  State<AdminHomeScreen> createState() => _AdminHomeScreenState();
}

class _AdminHomeScreenState extends State<AdminHomeScreen> {
  int _activeTabIndex = 0; // 0: Dashboard, 1: Users, 2: Hosts, 3: Staff Admins, 4: Roles
  String _userSearchQuery = '';
  String _hostSearchQuery = '';

  // Platform metrics
  final Map<String, dynamic> _stats = {
    'totalUsers': '1,245,320',
    'liveHosts': '8,420',
    'todayLive': '1,264',
    'reports': '56',
  };

  // Sample Users (Module 10.2)
  final List<Map<String, String>> _users = [
    {
      'id': 'U10298462',
      'username': 'User_98462',
      'nickname': 'Star Broadcaster',
      'country': 'Pakistan',
      'status': 'Active',
      'email': 'star.98462@example.com',
      'wealth': 'Lv.14',
    },
    {
      'id': 'U10298311',
      'username': 'User_Mike',
      'nickname': 'Mike Vance',
      'country': 'United States',
      'status': 'Suspended',
      'email': 'mike.vance@example.com',
      'wealth': 'Lv.8',
    },
    {
      'id': 'U10298715',
      'username': 'Host_Sara',
      'nickname': 'Sara Khan',
      'country': 'United Arab Emirates',
      'status': 'Active',
      'email': 'sara.khan@popohost.local',
      'wealth': 'Lv.22',
    },
    {
      'id': 'U10298721',
      'username': 'Host_Maya',
      'nickname': 'Maya Lin',
      'country': 'Singapore',
      'status': 'Pending',
      'email': 'maya.lin@example.com',
      'wealth': 'Lv.4',
    },
    {
      'id': 'U10298005',
      'username': 'User_Rashid',
      'nickname': 'Rashid Ali',
      'country': 'Saudi Arabia',
      'status': 'Active',
      'email': 'rashid.ali@example.com',
      'wealth': 'Lv.18',
    },
  ];

  // Sample Hosts (Module 10.2)
  final List<Map<String, String>> _hosts = [
    {
      'id': 'H3007542',
      'username': 'Host_Sara',
      'nickname': 'Sara Khan',
      'country': 'United Arab Emirates',
      'hostStatus': 'Active',
      'activityStatus': 'Live Now',
      'tier': 'Tier S',
      'agency': 'Gulf Star Creators',
    },
    {
      'id': 'H3008721',
      'username': 'Host_Maya',
      'nickname': 'Maya Lin',
      'country': 'Singapore',
      'hostStatus': 'Pending',
      'activityStatus': 'Idle',
      'tier': 'Tier C',
      'agency': 'Asia Talent Guild',
    },
    {
      'id': 'H3007612',
      'username': 'Host_Elena',
      'nickname': 'Elena Rostova',
      'country': 'United Kingdom',
      'hostStatus': 'Active',
      'activityStatus': 'In Party Room',
      'tier': 'Tier A',
      'agency': 'Crown Management UK',
    },
    {
      'id': 'H3007890',
      'username': 'Host_Fatima',
      'nickname': 'Fatima Zahra',
      'country': 'Turkey',
      'hostStatus': 'Active',
      'activityStatus': 'Offline',
      'tier': 'Tier B',
      'agency': 'Bosphorus Media',
    },
    {
      'id': 'H3009001',
      'username': 'Host_Bilal',
      'nickname': 'Bilal Khan',
      'country': 'Pakistan',
      'hostStatus': 'Active',
      'activityStatus': 'Live Now',
      'tier': 'Tier S',
      'agency': 'Lahore Rising Stars',
    },
  ];

  // Sample Live Sessions (Module 10.3)
  final List<Map<String, String>> _liveSessions = [
    {
      'id': 'LIV-88201',
      'room': '88201',
      'username': 'Host_Lina',
      'title': 'Acoustic chill & sing-along night ✨',
      'category': 'Entertainment',
      'viewers': '12.4K',
      'duration': '1h 14m',
      'status': 'LIVE',
    },
    {
      'id': 'LIV-88202',
      'room': '88202',
      'username': 'Host_Riya',
      'title': 'Bollywood hits & piano live sessions 🎹',
      'category': 'Music',
      'viewers': '8.9K',
      'duration': '58m',
      'status': 'LIVE',
    },
    {
      'id': 'LIV-88203',
      'room': '88203',
      'username': 'Host_Emma',
      'title': 'Late night coffee & real talks ☕',
      'category': 'Chat',
      'viewers': '6.7K',
      'duration': '42m',
      'status': 'LIVE',
    },
    {
      'id': 'LIV-88021',
      'room': '88021',
      'username': 'Host_Sara',
      'title': 'Official Kigio Partner Gala & PK 🏆',
      'category': 'Entertainment',
      'viewers': '15.2K',
      'duration': '1h 55m',
      'status': 'LIVE',
    },
  ];

  // Sample Reports (Module 10.4)
  final List<Map<String, String>> _reports = [
    {
      'id': '#RP98421',
      'reporter': 'User_98462',
      'reported': 'Host_Elena',
      'category': 'Unsuitable Content',
      'status': 'Pending',
      'priority': 'High',
      'time': '2m ago',
    },
    {
      'id': '#RP98420',
      'reporter': 'User_Mike',
      'reported': 'User_Tariq99',
      'category': 'Harassment & Abuse',
      'status': 'Under Review',
      'priority': 'Urgent',
      'time': '6m ago',
    },
    {
      'id': '#RP98419',
      'reporter': 'Host_Sara',
      'reported': 'User_Devon',
      'category': 'Offensive Language',
      'status': 'Pending',
      'priority': 'Medium',
      'time': '10m ago',
    },
    {
      'id': '#RP98418',
      'reporter': 'User_Mike',
      'reported': 'User_SpamBot1',
      'category': 'Spam & Promotion',
      'status': 'Pending',
      'priority': 'Low',
      'time': '16m ago',
    },
    {
      'id': '#RP98414',
      'reporter': 'Host_Sara',
      'reported': 'Host_Carlos',
      'category': 'Room Rule Violation',
      'status': 'Resolved',
      'priority': 'Low',
      'time': '2h ago',
    },
  ];

  // Sample Safety Cases (Module 10.5)
  final List<Map<String, String>> _safetyCases = [
    {
      'id': '#CS-7701',
      'user': 'User_98462',
      'category': 'Age Verification Review',
      'priority': 'Urgent',
      'status': 'Under Review',
      'time': '15m ago',
      'host': 'Host_Elena',
    },
    {
      'id': '#CS-7702',
      'user': 'User_Tariq99',
      'category': 'Inappropriate Interaction',
      'priority': 'High',
      'status': 'Under Review',
      'time': '1h ago',
      'host': 'None',
    },
    {
      'id': '#CS-7703',
      'user': 'User_Devon',
      'category': 'Underage Stream Flag',
      'priority': 'High',
      'status': 'Pending',
      'time': '1.5h ago',
      'host': 'None',
    },
    {
      'id': '#CS-7705',
      'user': 'Popo_Support_Official_Fake',
      'category': 'Grooming Prevention Alert',
      'priority': 'Urgent',
      'status': 'Escalated',
      'time': '3h ago',
      'host': 'None',
    },
    {
      'id': '#CS-7704',
      'user': 'User_SpamBot1',
      'category': 'Restricted Contact Violation',
      'priority': 'Medium',
      'status': 'Resolved',
      'time': '2.5h ago',
      'host': 'None',
    },
  ];

  // Sample Content & Economy Items (Module 10.6)
  final List<Map<String, String>> _economyGifts = [
    {
      'id': 'GFT-ROSE-01',
      'name': 'Red Velvet Rose',
      'category': 'Popular',
      'coins': '10',
      'status': 'Active',
      'usage': '452K',
    },
    {
      'id': 'GFT-LOVE-02',
      'name': 'Heart Sparkle Fireworks',
      'category': 'Romantic',
      'coins': '99',
      'status': 'Active',
      'usage': '184K',
    },
    {
      'id': 'GFT-CAR-03',
      'name': 'Cyber Sports Car',
      'category': 'Luxury',
      'coins': '2,999',
      'status': 'Active',
      'usage': '24.8K',
    },
    {
      'id': 'GFT-YACHT-04',
      'name': 'Ocean Sovereign Yacht',
      'category': 'Luxury',
      'coins': '9,999',
      'status': 'Active',
      'usage': '8.2K',
    },
    {
      'id': 'GFT-DRAGON-05',
      'name': 'Mythic Golden Dragon',
      'category': 'Special',
      'coins': '19,999',
      'status': 'Active',
      'usage': '3.4K',
    },
  ];

  // Sample admin list (Module 10.1)
  final List<Map<String, String>> _admins = [
    {
      'id': 'ADM-001',
      'name': 'Ayesha Noor',
      'role': 'Super Admin',
      'status': 'Active',
      'email': 'ayesha.noor@admin.popolive.local',
    },
    {
      'id': 'ADM-002',
      'name': 'Tariq Vance',
      'role': 'Super Admin',
      'status': 'Active',
      'email': 'tariq.vance@admin.popolive.local',
    },
    {
      'id': 'ADM-003',
      'name': 'Mina Chen',
      'role': 'Admin',
      'status': 'Active',
      'email': 'mina.chen@admin.popolive.local',
    },
  ];

  // 6 Predefined Roles
  final List<Map<String, dynamic>> _roles = [
    {
      'name': 'Super Admin',
      'desc': 'Unrestricted platform root privileges across all systems.',
      'count': 2,
      'protected': true,
    },
    {
      'name': 'Admin',
      'desc': 'User and host operations, live room policing, and content curation.',
      'count': 2,
      'protected': false,
    },
    {
      'name': 'Moderator',
      'desc': 'Live stream safety, community queue reports, and chat violations.',
      'count': 2,
      'protected': false,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0B0516),
      appBar: AppBar(
        backgroundColor: const Color(0xFF160A2D),
        elevation: 0,
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: const Color(0xFFFF0F7B).withOpacity(0.2),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(Icons.shield_outlined, color: Color(0xFFFF0F7B), size: 20),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Kigio Live Admin',
                  style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                ),
                Text(
                  'Main Platform Dashboard & Analytics Suite · 10.9',
                  style: TextStyle(color: Colors.white54, fontSize: 10),
                ),
              ],
            ),
          ],
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Navigation Pills (Dashboard / Users / Hosts / Live Monitor / Reports / Child Safety / Economy / Agency / News / Staff / Roles)
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildFilterPill('Dashboard', 0),
                const SizedBox(width: 8),
                _buildFilterPill('Users', 1),
                const SizedBox(width: 8),
                _buildFilterPill('Hosts', 2),
                const SizedBox(width: 8),
                _buildFilterPill('Live Monitor', 5),
                const SizedBox(width: 8),
                _buildFilterPill('Reports', 6),
                const SizedBox(width: 8),
                _buildFilterPill('Child Safety', 7),
                const SizedBox(width: 8),
                _buildFilterPill('Content & Economy', 8),
                const SizedBox(width: 8),
                _buildFilterPill('Agency & Payouts', 9),
                const SizedBox(width: 8),
                _buildFilterPill('News & Push', 10),
                const SizedBox(width: 8),
                _buildFilterPill('Store Release', 11),
                const SizedBox(width: 8),
                _buildFilterPill('Staff Admins', 3),
                const SizedBox(width: 8),
                _buildFilterPill('Roles', 4),
              ],
            ),
          ),

          const SizedBox(height: 18),

          // TAB 0: Dashboard Overview (Module 10.9 Main Platform Dashboard)
          if (_activeTabIndex == 0) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'EXECUTIVE PLATFORM OVERVIEW',
                  style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFF0F7B).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.3)),
                  ),
                  child: const Text('Live Telemetry', style: TextStyle(color: Color(0xFFFF0F7B), fontSize: 10, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 12),
            // 4 Hero Cards matching 10_09_dashboard.png
            Row(
              children: [
                Expanded(
                  child: _buildHeroMetricCard('Total Users', '1,245,320', '+12.4%', Icons.people_outline, const Color(0xFF3B82F6), 1),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: _buildHeroMetricCard('Active Hosts', '8,420', '+8.2%', Icons.mic_none, const Color(0xFFA855F7), 2),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: _buildHeroMetricCard('Live Sessions', '56,320', '+15.6%', Icons.sensors, const Color(0xFFFF0F7B), 5),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: _buildHeroMetricCard('Total Coins', '98,540,000', '+24.1%', Icons.monetization_on_outlined, const Color(0xFFFBBF24), 8),
                ),
              ],
            ),
            const SizedBox(height: 18),

            // Mon-Sun Weekly Activity Bar Chart matching 10_09_dashboard.png
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D).withOpacity(0.9),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: const Color(0xFFA855F7).withOpacity(0.3)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Weekly Active Engagement (Mon - Sun)',
                        style: TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.08),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: const Text('Past 7 Days', style: TextStyle(color: Colors.white70, fontSize: 10)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    height: 110,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        _buildMobileBarColumn('Mon', 0.65, '820K'),
                        _buildMobileBarColumn('Tue', 0.78, '980K'),
                        _buildMobileBarColumn('Wed', 0.85, '1.05M'),
                        _buildMobileBarColumn('Thu', 0.72, '910K'),
                        _buildMobileBarColumn('Fri', 0.94, '1.18M'),
                        _buildMobileBarColumn('Sat', 1.0, '1.24M', isPeak: true),
                        _buildMobileBarColumn('Sun', 0.88, '1.10M'),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18),

            // Quick Navigation Hub
            const Text(
              'QUICK MODULE DIRECTORY',
              style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
            ),
            const SizedBox(height: 10),
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisSpacing: 10,
              mainAxisSpacing: 10,
              childAspectRatio: 2.2,
              children: [
                _buildQuickNavTile('User Directory', '1.2M users', Icons.people_outline, const Color(0xFF3B82F6), 1),
                _buildQuickNavTile('Host Operations', '8.4k hosts', Icons.mic_none, const Color(0xFFA855F7), 2),
                _buildQuickNavTile('Live Monitor', '1.2k streams', Icons.sensors, const Color(0xFFFF0F7B), 5),
                _buildQuickNavTile('Report Queue', '32 pending', Icons.flag_outlined, const Color(0xFFF59E0B), 6),
                _buildQuickNavTile('Child Safety', '4 high alerts', Icons.security, const Color(0xFFF43F5E), 7),
                _buildQuickNavTile('Content Store', '98.5M coins', Icons.storefront, const Color(0xFF10B981), 8),
                _buildQuickNavTile('Agencies & Payouts', '22 claims', Icons.account_balance, const Color(0xFFEC4899), 9),
                _buildQuickNavTile('News & Broadcast', '8 languages', Icons.notifications_none, const Color(0xFF06B6D4), 10),
              ],
            ),
          ],

          // TAB 1: User Management (Module 10.2)
          if (_activeTabIndex == 1) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'User Directory',
                  style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                ),
                Text(
                  '${_users.length} Users',
                  style: const TextStyle(color: Color(0xFFFF0F7B), fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              onChanged: (val) => setState(() => _userSearchQuery = val),
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: InputDecoration(
                hintText: 'Search by ID, username...',
                hintStyle: const TextStyle(color: Colors.white38),
                prefixIcon: const Icon(Icons.search, color: Colors.white38, size: 18),
                filled: true,
                fillColor: const Color(0xFF160A2D),
                contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide(color: Colors.purple.withOpacity(0.3)),
                ),
              ),
            ),
            const SizedBox(height: 14),
            ..._users
                .filterUsers(_userSearchQuery)
                .map((u) => _buildUserCard(u)),
          ],

          // TAB 2: Host Management (Module 10.2)
          if (_activeTabIndex == 2) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Host & Creator Directory',
                  style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                ),
                Text(
                  '${_hosts.length} Creators',
                  style: const TextStyle(color: Color(0xFFA855F7), fontSize: 12, fontWeight: FontWeight.bold),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              onChanged: (val) => setState(() => _hostSearchQuery = val),
              style: const TextStyle(color: Colors.white, fontSize: 12),
              decoration: InputDecoration(
                hintText: 'Search by host ID, username, agency...',
                hintStyle: const TextStyle(color: Colors.white38),
                prefixIcon: const Icon(Icons.search, color: Colors.white38, size: 18),
                filled: true,
                fillColor: const Color(0xFF160A2D),
                contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide(color: Colors.purple.withOpacity(0.3)),
                ),
              ),
            ),
            const SizedBox(height: 14),
            ..._hosts
                .filterHosts(_hostSearchQuery)
                .map((h) => _buildHostCard(h)),
          ],

          // TAB 3: Staff Admins (Module 10.1)
          if (_activeTabIndex == 3) ...[
            const Text(
              'Staff Administrator Directory',
              style: TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 10),
            ..._admins.map((adm) => Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.purple.withOpacity(0.2)),
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    backgroundColor: const Color(0xFFFF0F7B).withOpacity(0.2),
                    child: Text(
                      adm['name']!.substring(0, 1),
                      style: const TextStyle(color: Color(0xFFFF0F7B), fontWeight: FontWeight.bold),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          adm['name']!,
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                        ),
                        Text(
                          '${adm['role']} · ${adm['email']}',
                          style: const TextStyle(color: Colors.white54, fontSize: 11),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            )),
          ],

          // TAB 4: Roles (Module 10.1)
          if (_activeTabIndex == 4) ...[
            const Text(
              'Platform Roles Hierarchy',
              style: TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 10),
            ..._roles.map((r) => Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.purple.withOpacity(0.2)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    r['name'],
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 15),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    r['desc'],
                    style: const TextStyle(color: Colors.white70, fontSize: 12),
                  ),
                ],
              ),
            )),
          ],

          // TAB 5: Live Monitor (Module 10.3)
          if (_activeTabIndex == 5) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Live Video Streams',
                  style: TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: Colors.red.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: Colors.redAccent.withOpacity(0.5)),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.fiber_manual_record, color: Colors.redAccent, size: 8),
                      SizedBox(width: 4),
                      Text('1,264 LIVE', style: TextStyle(color: Colors.redAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ..._liveSessions.map((s) => Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.purple.withOpacity(0.25)),
              ),
              child: Row(
                children: [
                  Stack(
                    children: [
                      CircleAvatar(
                        radius: 22,
                        backgroundColor: const Color(0xFFFF0F7B).withOpacity(0.2),
                        child: Text(
                          s['username']!.replaceAll('Host_', '').substring(0, 1),
                          style: const TextStyle(color: Color(0xFFFF0F7B), fontWeight: FontWeight.bold, fontSize: 16),
                        ),
                      ),
                      Positioned(
                        top: 0,
                        right: 0,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                          decoration: BoxDecoration(
                            color: Colors.red,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: const Text('LIVE', style: TextStyle(color: Colors.white, fontSize: 7, fontWeight: FontWeight.bold)),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(
                              s['username']!,
                              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                            ),
                            const SizedBox(width: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                              decoration: BoxDecoration(
                                color: const Color(0xFFFF0F7B).withOpacity(0.15),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                s['category']!,
                                style: const TextStyle(color: Color(0xFFFF0F7B), fontSize: 9, fontWeight: FontWeight.bold),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 2),
                        Text(
                          s['title']!,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(color: Colors.white70, fontSize: 11),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Room #${s['room']} · ${s['duration']}',
                          style: const TextStyle(color: Colors.white38, fontSize: 10),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0E061E),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: Colors.purple.withOpacity(0.3)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.remove_red_eye_outlined, color: Color(0xFFFF0F7B), size: 12),
                        const SizedBox(width: 4),
                        Text(
                          s['viewers']!,
                          style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            )),
          ],

          // TAB 6: REPORTS QUEUE (Module 10.4)
          if (_activeTabIndex == 6) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'REPORT QUEUE · INCIDENT TRIAGE',
                  style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF59E0B).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFF59E0B).withOpacity(0.4)),
                  ),
                  child: const Text('56 Active', style: TextStyle(color: Color(0xFFFCD34D), fontSize: 10, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ..._reports.map((rep) {
              final isPending = rep['status'] == 'Pending';
              final isReview = rep['status'] == 'Under Review';
              final isUrgent = rep['priority'] == 'Urgent';
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFF160A2D),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: isUrgent ? const Color(0xFFF43F5E).withOpacity(0.5) : const Color(0xFFA855F7).withOpacity(0.2),
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Report ${rep['id']}',
                          style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold, fontFamily: 'monospace'),
                        ),
                        Text(
                          rep['time']!,
                          style: const TextStyle(color: Colors.white38, fontSize: 10),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                rep['category']!,
                                style: const TextStyle(color: Color(0xFFFF0F7B), fontSize: 12, fontWeight: FontWeight.w600),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Target: ${rep['reported']} · By ${rep['reporter']}',
                                style: const TextStyle(color: Colors.white70, fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: isPending
                                ? const Color(0xFFF59E0B).withOpacity(0.2)
                                : isReview
                                    ? const Color(0xFFA855F7).withOpacity(0.2)
                                    : const Color(0xFF10B981).withOpacity(0.2),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: isPending
                                  ? const Color(0xFFF59E0B).withOpacity(0.4)
                                  : isReview
                                      ? const Color(0xFFA855F7).withOpacity(0.4)
                                      : const Color(0xFF10B981).withOpacity(0.4),
                            ),
                          ),
                          child: Text(
                            rep['status']!,
                            style: TextStyle(
                              color: isPending
                                  ? const Color(0xFFFCD34D)
                                  : isReview
                                      ? const Color(0xFFD8B4FE)
                                      : const Color(0xFF6EE7B7),
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              );
            }).toList(),
          ],

          // TAB 7: CHILD SAFETY OPERATIONS (Module 10.5)
          if (_activeTabIndex == 7) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'CHILD SAFETY OPERATIONS · TRUST & SAFETY',
                  style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF43F5E).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFF43F5E).withOpacity(0.4)),
                  ),
                  child: const Text('24 Cases', style: TextStyle(color: Color(0xFFFDA4AF), fontSize: 10, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 12),
            ..._safetyCases.map((sc) {
              final isUrgent = sc['priority'] == 'Urgent';
              final isEscalated = sc['status'] == 'Escalated';
              final isResolved = sc['status'] == 'Resolved';
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFF160A2D),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: isUrgent ? const Color(0xFFF43F5E).withOpacity(0.5) : const Color(0xFFA855F7).withOpacity(0.2),
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'Safety Case ${sc['id']}',
                          style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold, fontFamily: 'monospace'),
                        ),
                        Text(
                          sc['time']!,
                          style: const TextStyle(color: Colors.white38, fontSize: 10),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                sc['category']!,
                                style: const TextStyle(color: Color(0xFFFF0F7B), fontSize: 12, fontWeight: FontWeight.w600),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Target: ${sc['user']}',
                                style: const TextStyle(color: Colors.white70, fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: isUrgent || isEscalated
                                ? const Color(0xFFF43F5E).withOpacity(0.2)
                                : isResolved
                                    ? const Color(0xFF10B981).withOpacity(0.2)
                                    : const Color(0xFFA855F7).withOpacity(0.2),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: isUrgent || isEscalated
                                  ? const Color(0xFFF43F5E).withOpacity(0.4)
                                  : isResolved
                                      ? const Color(0xFF10B981).withOpacity(0.4)
                                      : const Color(0xFFA855F7).withOpacity(0.4),
                            ),
                          ),
                          child: Text(
                            sc['status']!,
                            style: TextStyle(
                              color: isUrgent || isEscalated
                                  ? const Color(0xFFFDA4AF)
                                  : isResolved
                                      ? const Color(0xFF6EE7B7)
                                      : const Color(0xFFD8B4FE),
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              );
            }).toList(),
          ],

          // TAB 8: CONTENT & ECONOMY ADMIN (Module 10.6)
          if (_activeTabIndex == 8) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'CONTENT & ECONOMY · COINS & GIFTS',
                  style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: const Color(0xFFF59E0B).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFF59E0B).withOpacity(0.4)),
                  ),
                  child: const Text('14.8M Coins', style: TextStyle(color: Color(0xFFFCD34D), fontSize: 10, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 12),
            // Hub Cards Quick Row
            Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF160A2D),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.3)),
                    ),
                    child: const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(Icons.play_circle_outline, color: Color(0xFFFF0F7B), size: 20),
                        SizedBox(height: 6),
                        Text('Live Categories', style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                        Text('7 Active Topics', style: TextStyle(color: Colors.white54, fontSize: 10)),
                      ],
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF160A2D),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFA855F7).withOpacity(0.3)),
                    ),
                    child: const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(Icons.image_outlined, color: Color(0xFFA855F7), size: 20),
                        SizedBox(height: 6),
                        Text('Banners & Promos', style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                        Text('21 Carousels', style: TextStyle(color: Colors.white54, fontSize: 10)),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            const Text(
              'Interactive Virtual Gifts Catalog',
              style: TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            ..._economyGifts.map((g) {
              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFF160A2D),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.purple.withOpacity(0.2)),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: const Color(0xFFFF0F7B).withOpacity(0.15),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(Icons.card_giftcard, color: Color(0xFFFF0F7B), size: 20),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            g['name']!,
                            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                          ),
                          Text(
                            '${g['category']} · Used ${g['usage']} times',
                            style: const TextStyle(color: Colors.white54, fontSize: 11),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: const Color(0xFF0E061E),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: const Color(0xFFF59E0B).withOpacity(0.3)),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.monetization_on_outlined, color: Color(0xFFF59E0B), size: 12),
                          const SizedBox(width: 4),
                          Text(
                            '${g['coins']} Coins',
                            style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 11, fontWeight: FontWeight.bold),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            }).toList(),
          ],

          // TAB 9: AGENCY, SELLER & PAYOUT ADMIN (Module 10.7)
          if (_activeTabIndex == 9) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'AGENCY, SELLER & PAYOUT ADMIN',
                  style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFF0F7B).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.4)),
                  ),
                  child: const Text('22 Claims', style: TextStyle(color: Color(0xFFFF7BB0), fontSize: 10, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 12),
            // Primary 4 Hub Cards matching 10_07 Reference
            Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF160A2D),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.blueAccent.withOpacity(0.4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            CircleAvatar(
                              radius: 14,
                              backgroundColor: Colors.blueAccent.withOpacity(0.2),
                              child: const Icon(Icons.people, color: Colors.blueAccent, size: 14),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                              decoration: BoxDecoration(color: const Color(0xFF34D399).withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                              child: const Text('Active', style: TextStyle(color: Color(0xFF34D399), fontSize: 9, fontWeight: FontWeight.bold)),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        const Text('Agency Alpha', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12)),
                        const Text('AG1001 · 48 Hosts', style: TextStyle(color: Colors.white54, fontSize: 10)),
                      ],
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF160A2D),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.purpleAccent.withOpacity(0.4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            CircleAvatar(
                              radius: 14,
                              backgroundColor: Colors.purpleAccent.withOpacity(0.2),
                              child: const Icon(Icons.apartment, color: Colors.purpleAccent, size: 14),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                              decoration: BoxDecoration(color: const Color(0xFF34D399).withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                              child: const Text('Active', style: TextStyle(color: Color(0xFF34D399), fontSize: 9, fontWeight: FontWeight.bold)),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        const Text('Agency Prime', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12)),
                        const Text('AG1002 · 35 Hosts', style: TextStyle(color: Colors.white54, fontSize: 10)),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF160A2D),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            CircleAvatar(
                              radius: 14,
                              backgroundColor: const Color(0xFFFF0F7B).withOpacity(0.2),
                              child: const Icon(Icons.storefront, color: Color(0xFFFF0F7B), size: 14),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                              decoration: BoxDecoration(color: const Color(0xFF34D399).withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                              child: const Text('Active', style: TextStyle(color: Color(0xFF34D399), fontSize: 9, fontWeight: FontWeight.bold)),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        const Text('Seller_Rahul', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12)),
                        const Text('SL2001 · \$14.5k Sales', style: TextStyle(color: Colors.white54, fontSize: 10)),
                      ],
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFF160A2D),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: const Color(0xFFF59E0B).withOpacity(0.4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            CircleAvatar(
                              radius: 14,
                              backgroundColor: const Color(0xFFF59E0B).withOpacity(0.2),
                              child: const Icon(Icons.receipt_long, color: Color(0xFFF59E0B), size: 14),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                              decoration: BoxDecoration(color: const Color(0xFFF59E0B).withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                              child: const Text('Processing', style: TextStyle(color: Color(0xFFFCD34D), fontSize: 9, fontWeight: FontWeight.bold)),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        const Text('Payout Request', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12)),
                        const Text('#PYS-8421 · \$1,250', style: TextStyle(color: Colors.white54, fontSize: 10)),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            const Text(
              'PAYOUT REQUESTS QUEUE',
              style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.purple.withOpacity(0.25)),
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    backgroundColor: const Color(0xFFFF0F7B).withOpacity(0.2),
                    child: const Icon(Icons.account_balance_wallet, color: Color(0xFFFF0F7B), size: 18),
                  ),
                  const SizedBox(width: 12),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('#PYS-8421 · Seller_Rahul', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
                        Text('Bank Transfer (Meezan Bank) · PK64MEZN00...1234', style: TextStyle(color: Colors.white54, fontSize: 11)),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0E061E),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: const Color(0xFF10B981).withOpacity(0.3)),
                    ),
                    child: const Text('\$1,250 USD', style: TextStyle(color: Color(0xFF34D399), fontSize: 11, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            ),
          ],

          // TAB 10: NEWS, LANGUAGES & PUSH ADMIN (Module 10.8)
          if (_activeTabIndex == 10) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'NEWS, LANGUAGES & PUSH ADMIN',
                  style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFF0F7B).withOpacity(0.15),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.4)),
                  ),
                  child: const Text('Module 10.8 Live', style: TextStyle(color: Color(0xFFFF7BB0), fontSize: 10, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 12),
            // Visual Reference 10_08 Featured Articles Cards
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.35)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: PopoTheme.primary.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                        child: const Text('Events', style: TextStyle(color: PopoTheme.primary, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: const Color(0xFF34D399).withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                        child: const Text('Published', style: TextStyle(color: Color(0xFF34D399), fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Text('New Event Launch 🎉', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14)),
                  const SizedBox(height: 4),
                  const Text('Spring Carnival 2026 kicks off worldwide with exclusive gifts and leaderboards.', style: TextStyle(color: Colors.white70, fontSize: 11)),
                  const SizedBox(height: 8),
                  const Text('Jan 20, 2026 · By Sarah Jenkins', style: TextStyle(color: Colors.white38, fontSize: 10)),
                ],
              ),
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.purple.withOpacity(0.25)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: Colors.purple.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                        child: const Text('Promotions', style: TextStyle(color: Colors.purpleAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: const Color(0xFF34D399).withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                        child: const Text('Published', style: TextStyle(color: Color(0xFF34D399), fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Text('Host Promotion Update', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14)),
                  const SizedBox(height: 4),
                  const Text('Higher commission tiers and agency matching bonuses announced for Q1.', style: TextStyle(color: Colors.white70, fontSize: 11)),
                  const SizedBox(height: 8),
                  const Text('Jan 18, 2026 · By Admin Michael', style: TextStyle(color: Colors.white38, fontSize: 10)),
                ],
              ),
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: Colors.purple.withOpacity(0.25)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: Colors.indigo.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                        child: const Text('Updates', style: TextStyle(color: Colors.indigoAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: Colors.purpleAccent.withOpacity(0.2), borderRadius: BorderRadius.circular(8)),
                        child: const Text('Draft', style: TextStyle(color: Colors.purpleAccent, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Text('App New Features', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14)),
                  const SizedBox(height: 4),
                  const Text('Version 4.2 introduces multi-guest audio booths and coin seller verification badges.', style: TextStyle(color: Colors.white70, fontSize: 11)),
                  const SizedBox(height: 8),
                  const Text('Jan 15, 2026 · By Engineering Team', style: TextStyle(color: Colors.white38, fontSize: 10)),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'PUSH MARKETING & LOCALIZATION',
              style: TextStyle(color: Colors.white60, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 1.2),
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: const Color(0xFF160A2D),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: PopoTheme.primary.withOpacity(0.25)),
              ),
              child: Row(
                children: [
                  CircleAvatar(
                    backgroundColor: PopoTheme.primary.withOpacity(0.2),
                    child: const Icon(Icons.notifications_active, color: PopoTheme.primary, size: 18),
                  ),
                  const SizedBox(width: 12),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Weekend Top Up Bonanza', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
                        Text('Target: All Users · 1.4M Reach · Scheduled', style: TextStyle(color: Colors.white54, fontSize: 11)),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0E061E),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: PopoTheme.primary.withOpacity(0.3)),
                    ),
                    child: const Text('Queued', style: TextStyle(color: PopoTheme.primary, fontSize: 11, fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            ),
          ],

          // TAB 11: Store Release and Launch Rehearsal (Module 10.10)
          if (_activeTabIndex == 11) ...[
            Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF2E1065), Color(0xFF1E1B4B)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.4)),
                boxShadow: [
                  BoxShadow(color: const Color(0xFFFF0F7B).withOpacity(0.15), blurRadius: 16, offset: const Offset(0, 6)),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFF0F7B).withOpacity(0.2),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: const Color(0xFFFF0F7B).withOpacity(0.4)),
                        ),
                        child: const Text('MODULE 10.10', style: TextStyle(color: Color(0xFFFF0F7B), fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                      const Text('v1.0.0 · Build #104', style: TextStyle(color: Colors.white70, fontSize: 11, fontFamily: 'monospace')),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Text('Store Release & Launch', style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 4),
                  const Text('Production release gate, store listing previews, and launch rehearsal.', style: TextStyle(color: Colors.white60, fontSize: 12)),
                  const SizedBox(height: 16),

                  // 6 Checkpoints matching 10_10_store_release_and_launch_rehearsal.png
                  _buildReleaseCheckpoint('✓ Build Preparation', 'Release AAB & TestFlight IPA compilation complete'),
                  _buildReleaseCheckpoint('✓ App Configuration', 'Target API 35 (Android 15) & iOS 18.1 compliant'),
                  _buildReleaseCheckpoint('✓ Store Assets (Icon, Screenshots)', '1080x2400 and 1290x2796 assets loaded'),
                  _buildReleaseCheckpoint('✓ Store Listing Info', 'Multi-language metadata and mature 17+ ratings set'),
                  _buildReleaseCheckpoint('✓ Testing & QA', '31/32 test suites passed, 0 critical blockers'),
                  _buildReleaseCheckpoint('✓ Launch Rehearsal', 'All 9 dry-run deployment simulation gates clear'),

                  const SizedBox(height: 18),
                  // Ready for Store Release Button matching 10_10_store_release_and_launch_rehearsal.png
                  GestureDetector(
                    onTap: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('🚀 Ready for Store Release — Launch Rehearsal Confirmed!'),
                          backgroundColor: Color(0xFFFF0F7B),
                        ),
                      );
                    },
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Color(0xFFFF0F7B), Color(0xFFA855F7)],
                        ),
                        borderRadius: BorderRadius.circular(16),
                        boxShadow: [
                          BoxShadow(color: const Color(0xFFFF0F7B).withOpacity(0.4), blurRadius: 14, offset: const Offset(0, 4)),
                        ],
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.rocket_launch, color: Colors.white, size: 18),
                          SizedBox(width: 8),
                          Text(
                            'Ready for Store Release',
                            style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
          ],
        ],
      ),
    );
  }

  Widget _buildReleaseCheckpoint(String title, String subtitle) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: const Color(0xFF0E061E).withOpacity(0.8),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.purple.withOpacity(0.2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            margin: const EdgeInsets.only(top: 2),
            padding: const EdgeInsets.all(3),
            decoration: BoxDecoration(
              color: Colors.greenAccent.withOpacity(0.2),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.check, color: Colors.greenAccent, size: 12),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold)),
                const SizedBox(height: 2),
                Text(subtitle, style: const TextStyle(color: Colors.white54, fontSize: 10)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildUserCard(Map<String, String> u) {
    final statusColor = u['status'] == 'Active'
        ? const Color(0xFF34D399)
        : u['status'] == 'Suspended'
        ? const Color(0xFFF43F5E)
        : const Color(0xFFFBBF24);

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFF160A2D),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.purple.withOpacity(0.2)),
      ),
      child: Row(
        children: [
          CircleAvatar(
            backgroundColor: const Color(0xFFFF0F7B).withOpacity(0.2),
            child: Text(
              u['username']!.substring(0, 1),
              style: const TextStyle(color: Color(0xFFFF0F7B), fontWeight: FontWeight.bold),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  u['username']!,
                  style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                ),
                Text(
                  '${u['id']} · ${u['country']} · ${u['wealth']}',
                  style: const TextStyle(color: Colors.white54, fontSize: 11),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
            decoration: BoxDecoration(
              color: statusColor.withOpacity(0.15),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Text(
              u['status']!,
              style: TextStyle(color: statusColor, fontSize: 11, fontWeight: FontWeight.bold),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHostCard(Map<String, String> h) {
    final statusColor = h['hostStatus'] == 'Active'
        ? const Color(0xFF34D399)
        : h['hostStatus'] == 'Suspended'
        ? const Color(0xFFF43F5E)
        : const Color(0xFFFBBF24);

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFF160A2D),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.purple.withOpacity(0.25)),
      ),
      child: Row(
        children: [
          CircleAvatar(
            backgroundColor: const Color(0xFFA855F7).withOpacity(0.2),
            child: Text(
              h['username']!.substring(0, 1),
              style: const TextStyle(color: Color(0xFFA855F7), fontWeight: FontWeight.bold),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(
                      h['username']!,
                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 14),
                    ),
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1.5),
                      decoration: BoxDecoration(
                        color: Colors.purple.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        h['tier']!,
                        style: const TextStyle(color: Colors.purpleAccent, fontSize: 9, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ],
                ),
                Text(
                  '${h['id']} · ${h['agency']} · ${h['activityStatus']}',
                  style: const TextStyle(color: Colors.white54, fontSize: 11),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
            decoration: BoxDecoration(
              color: statusColor.withOpacity(0.15),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Text(
              h['hostStatus']!,
              style: TextStyle(color: statusColor, fontSize: 11, fontWeight: FontWeight.bold),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard(String label, String value, IconData icon, Color accent) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFF160A2D),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: accent.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                label.toUpperCase(),
                style: const TextStyle(color: Colors.white54, fontSize: 10, fontWeight: FontWeight.bold),
              ),
              Icon(icon, color: accent, size: 16),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: TextStyle(color: accent, fontSize: 20, fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }

  Widget _buildHeroMetricCard(String label, String value, String growth, IconData icon, Color accent, int targetTab) {
    return GestureDetector(
      onTap: () => setState(() => _activeTabIndex = targetTab),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: const Color(0xFF160A2D),
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: accent.withOpacity(0.35)),
          boxShadow: [
            BoxShadow(color: accent.withOpacity(0.08), blurRadius: 10, offset: const Offset(0, 4)),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(
                    color: accent.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(icon, color: accent, size: 16),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                  decoration: BoxDecoration(
                    color: Colors.green.withOpacity(0.15),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(growth, style: const TextStyle(color: Colors.greenAccent, fontSize: 9, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
            const SizedBox(height: 10),
            Text(value, style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
            const SizedBox(height: 2),
            Text(label, style: const TextStyle(color: Colors.white54, fontSize: 11)),
          ],
        ),
      ),
    );
  }

  Widget _buildMobileBarColumn(String day, double heightFactor, String label, {bool isPeak = false}) {
    return Column(
      mainAxisAlignment: MainAxisAlignment.end,
      children: [
        Text(label, style: TextStyle(color: isPeak ? const Color(0xFFFF0F7B) : Colors.white38, fontSize: 8, fontWeight: FontWeight.bold)),
        const SizedBox(height: 4),
        Container(
          width: 22,
          height: 65 * heightFactor,
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.bottomCenter,
              end: Alignment.topCenter,
              colors: isPeak
                  ? [const Color(0xFFA855F7), const Color(0xFFFF0F7B)]
                  : [const Color(0xFF7C3AED), const Color(0xFFA855F7).withOpacity(0.7)],
            ),
            borderRadius: BorderRadius.circular(6),
            boxShadow: isPeak
                ? [BoxShadow(color: const Color(0xFFFF0F7B).withOpacity(0.4), blurRadius: 6, spreadRadius: 1)]
                : null,
          ),
        ),
        const SizedBox(height: 6),
        Text(day, style: TextStyle(color: isPeak ? Colors.white : Colors.white60, fontSize: 10, fontWeight: isPeak ? FontWeight.bold : FontWeight.normal)),
      ],
    );
  }

  Widget _buildQuickNavTile(String title, String subtitle, IconData icon, Color accent, int targetTab) {
    return GestureDetector(
      onTap: () => setState(() => _activeTabIndex = targetTab),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
        decoration: BoxDecoration(
          color: const Color(0xFF160A2D).withOpacity(0.85),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: accent.withOpacity(0.25)),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: accent.withOpacity(0.15),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Icon(icon, color: accent, size: 16),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(title, style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold), maxLines: 1, overflow: TextOverflow.ellipsis),
                  Text(subtitle, style: const TextStyle(color: Colors.white54, fontSize: 9), maxLines: 1),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterPill(String title, int index) {
    final bool isSelected = _activeTabIndex == index;
    return GestureDetector(
      onTap: () => setState(() => _activeTabIndex = index),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFFFF0F7B) : const Color(0xFF160A2D),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: isSelected ? const Color(0xFFFF0F7B) : Colors.purple.withOpacity(0.25),
          ),
        ),
        child: Text(
          title,
          style: TextStyle(
            color: isSelected ? Colors.white : Colors.white70,
            fontSize: 12,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}

extension UserFilterExt on List<Map<String, String>> {
  List<Map<String, String>> filterUsers(String query) {
    if (query.trim().isEmpty) return this;
    final q = query.toLowerCase().trim();
    return where((u) =>
      u['username']!.toLowerCase().contains(q) ||
      u['id']!.toLowerCase().contains(q) ||
      u['email']!.toLowerCase().contains(q)
    ).toList();
  }
}

extension HostFilterExt on List<Map<String, String>> {
  List<Map<String, String>> filterHosts(String query) {
    if (query.trim().isEmpty) return this;
    final q = query.toLowerCase().trim();
    return where((h) =>
      h['username']!.toLowerCase().contains(q) ||
      h['id']!.toLowerCase().contains(q) ||
      h['agency']!.toLowerCase().contains(q)
    ).toList();
  }
}
