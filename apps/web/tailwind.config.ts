import type { Config } from 'tailwindcss';
import { colors } from './tokens/colors';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './tokens/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Official Locked Light Purple Tokens (S0/S1 — sourced from tokens/colors.ts)
        bgPage: colors.purpleTokens.bgPage,
        surface: colors.purpleTokens.surface,
        bgSurface: colors.purpleTokens.bgSurface,
        primary: {
          DEFAULT: colors.purpleTokens.primary,
          deep: colors.purpleTokens.primaryDeep,
          hover: colors.purpleTokens.primaryDeep,
          light: colors.purpleTokens.ctaStart,
        },
        primaryDeep: colors.purpleTokens.primaryDeep,
        ctaStart: colors.purpleTokens.ctaStart,
        ctaEnd: colors.purpleTokens.ctaEnd,
        textPrimary: colors.purpleTokens.textPrimary,
        textSecondary: colors.purpleTokens.textSecondary,
        liveBadge: colors.purpleTokens.liveBadge,
        dangerBadge: colors.purpleTokens.dangerBadge,
        searchFill: colors.purpleTokens.searchFill,
        divider: colors.purpleTokens.divider,
        stageBlack: colors.purpleTokens.stageBlack,

        // Central Kigio / Legacy Alias Palette (sourced from tokens/colors.ts)
        popo: {
          bgPage: colors.purpleTokens.bgPage,
          bgSurface: colors.purpleTokens.bgSurface,
          primary: colors.purpleTokens.primary,
          primaryDeep: colors.purpleTokens.primaryDeep,
          textPrimary: colors.purpleTokens.textPrimary,
          textSecondary: colors.purpleTokens.textSecondary,
          searchFill: colors.purpleTokens.searchFill,
          divider: colors.purpleTokens.divider,
          live: colors.purpleTokens.liveBadge,
          danger: colors.purpleTokens.dangerBadge,
          purple: {
            DEFAULT: colors.purple.DEFAULT,
            deep: colors.purple.deep,
            dark: colors.purple.deep,
            light: colors.purple.light,
            lavender: colors.purple.lavender,
            glow: colors.primary.glow,
          },
          // Retargeted Pink to Purple for backward compatibility
          pink: {
            DEFAULT: colors.purpleTokens.primary,
            hover: colors.purpleTokens.primaryDeep,
            light: colors.purpleTokens.ctaStart,
            glow: colors.primary.glow,
          },
          cyan: {
            DEFAULT: colors.cyan.DEFAULT,
            glow: colors.cyan.glow,
          },
          gold: {
            DEFAULT: colors.gold.DEFAULT,
            light: '#FFD700',
            dark: '#D97706',
            shimmer: colors.gold.shimmer,
          },
          dark: {
            950: '#0B0B10',
            900: '#111118',
            850: '#171722',
            800: '#1F1F2E',
            700: '#2C2C3E',
            600: '#3D3D52',
          },
          text: {
            primary: colors.text.primary,
            secondary: colors.text.secondary,
            muted: colors.text.muted,
            highlight: colors.purpleTokens.primary,
            gold: colors.text.gold,
          },
          state: {
            success: colors.state.success,
            warning: colors.state.warning,
            error: colors.state.error,
            info: colors.state.info,
          },
        },
      },
      backgroundImage: {
        'cta-gradient': colors.purpleTokens.ctaGradient,
        'banner-gradient': colors.purpleTokens.bannerGradient,
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-poppins)', 'system-ui', '-apple-system', 'sans-serif'],
        urdu: ['var(--font-urdu)', 'Noto Nastaliq Urdu', 'system-ui', 'serif'],
      },
      boxShadow: {
        'glow-purple': '0 0 24px -2px rgba(123, 43, 255, 0.45)',
        'glow-pink': '0 0 24px -2px rgba(123, 43, 255, 0.45)', // retargeted
        'glow-cyan': '0 0 20px -2px rgba(0, 229, 255, 0.35)',
        'glow-gold': '0 0 20px -2px rgba(255, 184, 0, 0.4)',
        'card-light': '0 4px 20px -2px rgba(123, 43, 255, 0.08), 0 0 0 1px #E6E0F0',
        'card-dark': '0 10px 30px -5px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.06)',
        'card-hover': '0 15px 35px -5px rgba(123, 43, 255, 0.15), 0 0 0 1px rgba(123, 43, 255, 0.3)',
      },
      keyframes: {
        'live-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.25)', opacity: '0.6' },
        },
        'wave-bar': {
          '0%, 100%': { height: '4px' },
          '50%': { height: '18px' },
        },
        'pk-shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'live-pulse': 'live-pulse 1.8s ease-in-out infinite',
        'wave-1': 'wave-bar 0.9s ease-in-out infinite',
        'wave-2': 'wave-bar 0.9s ease-in-out 0.2s infinite',
        'wave-3': 'wave-bar 0.9s ease-in-out 0.4s infinite',
        'pk-shimmer': 'pk-shimmer 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
