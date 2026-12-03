import 'package:flutter/material.dart';

import '../theme/popo_theme.dart';
import '../l10n/strings.dart';
import 'popo_icon_button.dart';
import 'popo_search_field.dart';

/// Kigio Live Top Chrome Header (S7 - Prompt 01)
/// Implements official Kigio Live brand mark, rounded search field with searchFill (#EEEDF5),
/// gift catalogue icon, and notification bell with badge counter.
class PopoTopHeader extends StatelessWidget implements PreferredSizeWidget {
  final VoidCallback? onSearchTap;
  final VoidCallback? onNotificationTap;
  final VoidCallback? onGiftTap;
  final VoidCallback? onLogoTap;
  final int notificationCount;
  final String? searchPlaceholder;
  final PreferredSizeWidget? bottom;
  final double bottomHeight;
  final List<Widget>? extraActions;

  const PopoTopHeader({
    super.key,
    this.onSearchTap,
    this.onNotificationTap,
    this.onGiftTap,
    this.onLogoTap,
    this.notificationCount = 0,
    this.searchPlaceholder,
    this.bottom,
    this.bottomHeight = 44.0,
    this.extraActions,
  });

  @override
  Size get preferredSize =>
      Size.fromHeight(56.0 + (bottom != null ? bottomHeight : 0.0));

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: PopoTheme.surface,
        border: Border(
          bottom: BorderSide(
            color: PopoTheme.borderSubtle,
            width: 1.0,
          ),
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Top Action Bar
            Container(
              height: 52.0,
              padding: const EdgeInsets.symmetric(horizontal: 12.0),
              child: Row(
                children: [
                  // 1. Official Kigio Live Brand Mark
                  _buildBrandLogo(context),
                  const SizedBox(width: 8.0),

                  // 2. Rounded Search Field
                  Expanded(
                    child: _buildSearchField(),
                  ),
                  const SizedBox(width: 6.0),

                  // Optional Extra Actions (e.g. Near / Language)
                  if (extraActions != null) ...extraActions!,

                  // 3. Virtual Gift Icon
                  _buildGiftButton(),

                  // 4. Notification Bell Icon with Badge
                  _buildNotificationButton(),
                ],
              ),
            ),

            // Optional Sub-navigation Tabs (e.g. Explore / Following / For You)
            if (bottom != null) bottom!,
          ],
        ),
      ),
    );
  }

  Widget _buildBrandLogo(BuildContext context) {
    return Semantics(
      button: true,
      label: 'Kigio Live',
      child: InkWell(
        key: const Key('header_brand_logo'),
        onTap: onLogoTap,
        borderRadius: BorderRadius.circular(10),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 4.0),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(9),
                child: Image.asset(
                  'assets/brand/kigio_logo.png',
                  width: 32,
                  height: 32,
                  fit: BoxFit.contain,
                  semanticLabel: 'Kigio Live',
                  errorBuilder: (_, __, ___) => Container(
                    width: 32,
                    height: 32,
                    decoration: BoxDecoration(
                      gradient: PopoTheme.ctaGradient,
                      borderRadius: BorderRadius.circular(9),
                    ),
                    alignment: Alignment.center,
                    child: const Text(
                      'KL',
                      style: TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w900,
                        fontSize: 13,
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSearchField() {
    return PopoSearchField(
      key: const Key('header_search_field'),
      hintText: searchPlaceholder ?? PopoStrings.get('search_title'),
      readOnly: true,
      onTap: onSearchTap,
      height: 36.0,
    );
  }

  Widget _buildGiftButton() {
    return PopoIconButton(
      key: const Key('header_gift_button'),
      icon: Icons.card_giftcard_rounded,
      iconSize: 21.0,
      size: 44.0,
      color: PopoTheme.primary,
      tooltip: PopoStrings.get('tab_gifts'),
      onPressed: onGiftTap,
    );
  }

  Widget _buildNotificationButton() {
    return PopoIconButton(
      key: const Key('header_notification_button'),
      icon: Icons.notifications_none_rounded,
      iconSize: 22.0,
      size: 44.0,
      color: PopoTheme.textPrimary,
      badgeCount: notificationCount,
      badgeColor: PopoTheme.dangerBadge,
      tooltip: PopoStrings.get('notifications_title'),
      onPressed: onNotificationTap,
    );
  }
}
