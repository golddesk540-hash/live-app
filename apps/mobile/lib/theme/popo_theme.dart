import 'package:flutter/material.dart';

/// Popo Live Official Purple Design System Theme
/// Source: docs/DESIGN_SYSTEM.md & docs/POPO_LIVE_PURPLE_UI_UX_PLAN.md
class PopoTheme {
  // ---------------------------------------------------------------------------
  // 12 Official Approved Purple Tokens (Phase U0 / Single Source of Truth)
  // ---------------------------------------------------------------------------

  /// Main application and web discovery background (#F4F0FA - soft lavender wash)
  static const Color bgPage = Color(0xFFF4F0FA);

  /// Cards, sheets and bottom navigation surfaces (#FFFFFF - crisp white)
  static const Color bgSurface = Color(0xFFFFFFFF);

  /// Active navigation, links and selected chips (#7B2BFF - signature violet)
  static const Color primary = Color(0xFF7B2BFF);

  /// Pressed interaction states (#5B1FD6 - deep violet)
  static const Color primaryDeep = Color(0xFF5B1FD6);

  /// Main headings and important text on light surfaces (#1A1228)
  static const Color textPrimary = Color(0xFF1A1228);

  /// Subtitles, host descriptions, and muted text (#6B6280 - muted gray-purple)
  static const Color textSecondary = Color(0xFF6B6280);

  /// LIVE indicators on stream cards (#FF2D55 - vivid red)
  static const Color liveBadge = Color(0xFFFF2D55);

  /// Message notification counts and critical alerts (#FF3B30 - danger red)
  static const Color dangerBadge = Color(0xFFFF3B30);

  /// Search field background fill (#EEEDF5 - soft rounded input fill)
  static const Color searchFill = Color(0xFFEEEDF5);

  /// Separators, card outlines, and hairlines (#E6E0F0)
  static const Color divider = Color(0xFFE6E0F0);

  // ---------------------------------------------------------------------------
  // Brand Color Aliases & Backward-Compatible Properties
  // ---------------------------------------------------------------------------
  static const Color background = bgPage;
  static const Color surface = bgSurface;
  static const Color surfaceLight = Color(0xFFFFFFFF);
  static const Color surfaceCardHover = Color(0xFFF8F5FD);
  static const Color primaryDark = primaryDeep;
  static const Color borderSubtle = divider;
  static const Color danger = dangerBadge;
  static const Color textTertiary = Color(0xFF9E98AB);

  // Accent & Functional colors
  static const Color cyan = Color(0xFF00E5FF); // Electric Cyan
  static const Color gold = Color(0xFFFFB800); // Imperial Gold / VIP
  static const Color success = Color(0xFF00E676);
  static const Color warning = Color(0xFFFFB800);

  // Navigation specific color aliases
  static const Color navActive = primary;
  static const Color navInactive = textSecondary;
  static const Color navSurface = bgSurface;

  // ---------------------------------------------------------------------------
  // Reusable Gradients
  // ---------------------------------------------------------------------------

  /// Primary CTA Gradient: Explore, Go Live and primary action buttons (#9B4DFF → #6A1BFF)
  static const LinearGradient ctaGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF9B4DFF), Color(0xFF6A1BFF)],
  );

  /// Backward-compatible alias for shared widgets calling PopoTheme.primaryGradient
  static const LinearGradient primaryGradient = ctaGradient;

  /// Promotional Hero Banner Gradient: (#B56CFF → #7B2BFF → #FF5CA8)
  /// Note: Reserved strictly for hero promotional carousel banners; do not apply globally.
  static const LinearGradient bannerGradient = LinearGradient(
    begin: Alignment.centerLeft,
    end: Alignment.centerRight,
    colors: [Color(0xFFB56CFF), Color(0xFF7B2BFF), Color(0xFFFF5CA8)],
  );

  static const LinearGradient goldGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFFFB800), Color(0xFFFF8800)],
  );

  static const LinearGradient cyanGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF00E5FF), Color(0xFF0091EA)],
  );

  static const LinearGradient surfaceGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFFFFFFF), Color(0xFFF4F0FA)],
  );

  // ---------------------------------------------------------------------------
  // ThemeData Configuration
  // ---------------------------------------------------------------------------

  /// Official Purple Light Theme Data (Primary Popo Live Theme)
  static ThemeData get purpleTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: bgPage,
      primaryColor: primary,
      colorScheme: const ColorScheme.light(
        primary: primary,
        secondary: primaryDeep,
        surface: bgSurface,
        error: dangerBadge,
        onPrimary: Colors.white,
        onSecondary: Colors.white,
        onSurface: textPrimary,
        onError: Colors.white,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: bgSurface,
        elevation: 0,
        scrolledUnderElevation: 1.0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: textPrimary,
          fontSize: 18,
          fontWeight: FontWeight.bold,
          letterSpacing: 0.2,
        ),
        iconTheme: IconThemeData(color: textPrimary),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: navSurface,
        selectedItemColor: navActive,
        unselectedItemColor: navInactive,
        type: BottomNavigationBarType.fixed,
        elevation: 8,
        selectedLabelStyle: TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.bold,
          letterSpacing: 0.3,
        ),
        unselectedLabelStyle: TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.normal,
        ),
      ),
      cardTheme: CardThemeData(
        color: bgSurface,
        elevation: 2,
        shadowColor: primary.withOpacity(0.08),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: divider, width: 1),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: bgSurface,
        elevation: 8,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: const BorderSide(color: divider, width: 1),
        ),
      ),
      dividerTheme: const DividerThemeData(
        color: divider,
        thickness: 1,
        space: 1,
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: searchFill,
        hintStyle: const TextStyle(
          color: textSecondary,
          fontSize: 13,
          fontWeight: FontWeight.w400,
        ),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(9999),
          borderSide: BorderSide.none,
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(9999),
          borderSide: BorderSide.none,
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(9999),
          borderSide: const BorderSide(color: primary, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(9999),
          borderSide: const BorderSide(color: dangerBadge, width: 1),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primary,
          foregroundColor: Colors.white,
          disabledBackgroundColor: primary.withOpacity(0.35),
          disabledForegroundColor: Colors.white70,
          elevation: 2,
          shape: const StadiumBorder(),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
          textStyle: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.bold,
            letterSpacing: 0.2,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: primary,
          side: const BorderSide(color: primary, width: 1.5),
          shape: const StadiumBorder(),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
          textStyle: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.bold,
            letterSpacing: 0.2,
          ),
        ),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: searchFill,
        selectedColor: primary.withOpacity(0.16),
        disabledColor: searchFill.withOpacity(0.5),
        labelStyle: const TextStyle(
          color: textPrimary,
          fontSize: 12,
          fontWeight: FontWeight.w500,
        ),
        secondaryLabelStyle: const TextStyle(
          color: primary,
          fontSize: 12,
          fontWeight: FontWeight.bold,
        ),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(9999),
          side: const BorderSide(color: divider, width: 1),
        ),
      ),
      textTheme: const TextTheme(
        headlineLarge: TextStyle(
          color: textPrimary,
          fontSize: 24,
          fontWeight: FontWeight.bold,
        ),
        headlineMedium: TextStyle(
          color: textPrimary,
          fontSize: 20,
          fontWeight: FontWeight.bold,
        ),
        titleLarge: TextStyle(
          color: textPrimary,
          fontSize: 16,
          fontWeight: FontWeight.w600,
        ),
        titleMedium: TextStyle(
          color: textPrimary,
          fontSize: 14,
          fontWeight: FontWeight.w600,
        ),
        bodyLarge: TextStyle(color: textPrimary, fontSize: 14),
        bodyMedium: TextStyle(color: textSecondary, fontSize: 12),
        labelSmall: TextStyle(
          color: textSecondary,
          fontSize: 10,
          letterSpacing: 0.5,
        ),
      ),
    );
  }

  /// Default application theme getter
  static ThemeData get theme => purpleTheme;

  /// Main Light Theme alias pointing to the official Purple theme
  static ThemeData get lightTheme => purpleTheme;

  /// Compatibility alias: returns the official Purple theme so any existing darkTheme callers
  /// transition seamlessly to the approved Purple UI/UX foundation
  static ThemeData get darkTheme => purpleTheme;
}
