/**
 * Kigio Live Design System — Color Tokens
 * Official Light Purple Design Constitution (S0/S1 — Single Source of Truth)
 * Reference: docs/KIGIO_LIVE_DESIGN_SEQUENCE_SAME_TO_SAME_PLAN.md
 */

export const colors = {
  // Official Locked Light Purple Tokens (S0/S1)
  purpleTokens: {
    bgPage: '#F4F0FA',
    surface: '#FFFFFF',
    bgSurface: '#FFFFFF',
    primary: '#7B2BFF',
    primaryDeep: '#5B1FD6',
    ctaStart: '#9B4DFF',
    ctaEnd: '#6A1BFF',
    ctaGradient: 'linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)',
    bannerGradient: 'linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)',
    textPrimary: '#1A1228',
    textSecondary: '#6B6280',
    liveBadge: '#FF2D55',
    dangerBadge: '#FF3B30',
    searchFill: '#EEEDF5',
    divider: '#E6E0F0',
    stageBlack: '#070814',
  },

  // Brand Primary (Mapped to Approved Violet #7B2BFF)
  primary: {
    DEFAULT: '#7B2BFF',
    hover: '#5B1FD6',
    active: '#4A15B8',
    light: '#9B4DFF',
    subtle: 'rgba(123, 43, 255, 0.12)',
    glow: 'rgba(123, 43, 255, 0.45)',
  },

  // Purple Palettes
  purple: {
    DEFAULT: '#7B2BFF',
    deep: '#5B1FD6',
    hover: '#5B1FD6',
    light: '#9B4DFF',
    lavender: '#F4F0FA',
    subtle: 'rgba(123, 43, 255, 0.15)',
  },

  secondary: {
    DEFAULT: '#5B1FD6',
    hover: '#4A15B8',
    light: '#7B2BFF',
    subtle: 'rgba(91, 31, 214, 0.15)',
  },

  cyan: {
    DEFAULT: '#00E5FF',      // Electric Cyan / PK Blue corner
    hover: '#00B4D8',
    subtle: 'rgba(0, 229, 255, 0.12)',
    glow: 'rgba(0, 229, 255, 0.4)',
  },

  // VIP & Economy (Coins, Wealth, Crowns)
  gold: {
    DEFAULT: '#FFB800',      // Imperial Gold
    hover: '#E6A600',
    shimmer: '#FFE885',
    subtle: 'rgba(255, 184, 0, 0.15)',
    glow: 'rgba(255, 184, 0, 0.4)',
  },

  // Broadcast & Live Status
  live: {
    DEFAULT: '#FF2D55',      // Live Broadcast Red
    pulse: '#FF455B',
    badge: '#FF2D55',
    glow: 'rgba(255, 45, 85, 0.55)',
  },

  // Light Surfaces (Purple System Default)
  background: {
    main: '#F4F0FA',         // Lavender Wash
    surface: '#FFFFFF',      // Pure White Card & Navigation
    card: '#FFFFFF',
    cardHover: '#F8F5FD',
    modal: '#FFFFFF',
    search: '#EEEDF5',
  },

  // Text Tokens
  text: {
    primary: '#1A1228',      // High contrast on light surfaces
    secondary: '#6B6280',    // Medium emphasis muted violet-gray
    muted: '#9E98AB',        // Subtle / Placeholders
    disabled: '#B4AFC0',     // Inactive
    inverse: '#FFFFFF',      // Text on dark/gradient backgrounds
    gold: '#FFD700',         // Coin & VIP text
    purple: '#7B2BFF',       // Accent text
    live: '#FF2D55',         // Live badge text
    cyan: '#00E5FF',         // Secondary accent text
  },

  // Borders & Dividers
  border: {
    subtle: '#E6E0F0',
    medium: '#D8CEE8',
    strong: '#C2B4DC',
    purple: 'rgba(123, 43, 255, 0.4)',
    gold: 'rgba(255, 184, 0, 0.4)',
    cyan: 'rgba(0, 229, 255, 0.4)',
  },

  // Semantic Feedback
  state: {
    success: '#10B981',      // Emerald Green
    warning: '#F59E0B',      // Amber
    error: '#FF3B30',        // Red / dangerBadge
    info: '#3B82F6',         // Sky Blue
  },

  // Gradients
  gradients: {
    primary: 'linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)',
    cta: 'linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)',
    banner: 'linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)',
    vip: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
    party: 'linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)',
    pkRed: 'linear-gradient(135deg, #FF2D55 0%, #FF5CA8 100%)',
    pkBlue: 'linear-gradient(135deg, #0070F3 0%, #00E5FF 100%)',
    cardLight: 'linear-gradient(180deg, #FFFFFF 0%, #F8F5FD 100%)',
    liveBadge: 'linear-gradient(90deg, #FF2D55 0%, #FF5CA8 100%)',
  },
} as const;
