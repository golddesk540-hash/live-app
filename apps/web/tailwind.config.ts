import type { Config } from 'tailwindcss';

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
        // 12 Official Approved Purple Tokens (Phase U0/U1)
        bgPage: '#F4F0FA',
        bgSurface: '#FFFFFF',
        primary: {
          DEFAULT: '#7B2BFF',
          deep: '#5B1FD6',
          hover: '#5B1FD6',
          light: '#9B4DFF',
        },
        primaryDeep: '#5B1FD6',
        textPrimary: '#1A1228',
        textSecondary: '#6B6280',
        liveBadge: '#FF2D55',
        dangerBadge: '#FF3B30',
        searchFill: '#EEEDF5',
        divider: '#E6E0F0',

        // Central Popo Brand Palette
        popo: {
          bgPage: '#F4F0FA',
          bgSurface: '#FFFFFF',
          primary: '#7B2BFF',
          primaryDeep: '#5B1FD6',
          textPrimary: '#1A1228',
          textSecondary: '#6B6280',
          searchFill: '#EEEDF5',
          divider: '#E6E0F0',
          live: '#FF2D55',
          danger: '#FF3B30',
          purple: {
            DEFAULT: '#7B2BFF',
            deep: '#5B1FD6',
            dark: '#5B1FD6',
            light: '#9B4DFF',
            lavender: '#F4F0FA',
            glow: 'rgba(123, 43, 255, 0.45)',
          },
          // Retargeted Pink to Purple for backward compatibility
          pink: {
            DEFAULT: '#7B2BFF',
            hover: '#5B1FD6',
            light: '#9B4DFF',
            glow: 'rgba(123, 43, 255, 0.45)',
          },
          cyan: {
            DEFAULT: '#00E5FF',
            glow: 'rgba(0, 229, 255, 0.4)',
          },
          gold: {
            DEFAULT: '#FFB800',
            light: '#FFD700',
            dark: '#D97706',
            shimmer: '#FFE885',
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
            primary: '#1A1228',
            secondary: '#6B6280',
            muted: '#9E98AB',
            highlight: '#7B2BFF',
            gold: '#FFD700',
          },
          state: {
            success: '#10B981',
            warning: '#F59E0B',
            error: '#FF3B30',
            info: '#3B82F6',
          },
        },
      },
      backgroundImage: {
        'cta-gradient': 'linear-gradient(135deg, #9B4DFF 0%, #6A1BFF 100%)',
        'banner-gradient': 'linear-gradient(90deg, #B56CFF 0%, #7B2BFF 50%, #FF5CA8 100%)',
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
