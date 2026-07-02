import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        xs: ['11px', '1.2'],
        sm: ['13px', '1.4'],
        base: ['15px', '1.5'],
        lg: ['17px', '1.4'],
        xl: ['20px', '1.3'],
        '2xl': ['24px', '1.2'],
        '3xl': ['30px', '1.15'],
      },
      spacing: {
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '16': '64px',
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '20px',
      },
      colors: {
        dark: {
          primary: '#0a0a0f',
          secondary: '#12121a',
          tertiary: '#1a1a26',
          glass: 'rgba(18, 18, 26, 0.7)',
          border: 'rgba(255, 255, 255, 0.06)',
          'border-hover': 'rgba(255, 255, 255, 0.12)',
          text: {
            primary: '#f1f1f6',
            secondary: '#9d9db0',
            tertiary: '#6b6b80',
          },
          accent: {
            DEFAULT: '#8b5cf6',
            hover: '#a78bfa',
            glow: 'rgba(139, 92, 246, 0.3)',
          },
          bubble: {
            user: '#8b5cf6',
            ai: '#1a1a26',
          },
        },
        light: {
          primary: '#f8f8fc',
          secondary: '#ffffff',
          tertiary: '#f0f0f6',
          glass: 'rgba(255, 255, 255, 0.8)',
          border: 'rgba(0, 0, 0, 0.08)',
          'border-hover': 'rgba(0, 0, 0, 0.15)',
          text: {
            primary: '#0a0a0f',
            secondary: '#5a5a6e',
            tertiary: '#9d9db0',
          },
          accent: {
            DEFAULT: '#7c3aed',
            hover: '#6d28d9',
            glow: 'rgba(124, 58, 237, 0.2)',
          },
          bubble: {
            user: '#7c3aed',
            ai: '#ffffff',
          },
        },
      },
      boxShadow: {
        'dark-sm': '0 1px 3px rgba(0,0,0,0.4)',
        'dark-md': '0 4px 12px rgba(0,0,0,0.5)',
        'dark-lg': '0 8px 32px rgba(0,0,0,0.6)',
        'dark-glow': '0 0 20px rgba(139,92,246,0.25)',
        'light-sm': '0 1px 3px rgba(0,0,0,0.06)',
        'light-md': '0 4px 12px rgba(0,0,0,0.08)',
        'light-lg': '0 8px 32px rgba(0,0,0,0.1)',
        'light-glow': '0 0 20px rgba(124,58,237,0.15)',
      },
      blur: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideOutLeft: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        typingBounce: {
          '0%, 60%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '30%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(139,92,246,0.2)' },
          '50%': { boxShadow: '0 0 20px rgba(139,92,246,0.4)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 200ms ease-out',
        slideUp: 'slideUp 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideInLeft: 'slideInLeft 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideOutLeft: 'slideOutLeft 300ms cubic-bezier(0.16, 1, 0.3, 1)',
        scaleIn: 'scaleIn 200ms ease-out',
        typingBounce: 'typingBounce 1.2s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2s ease-in-out infinite',
        shimmer: 'shimmer 1.5s infinite linear',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};

export default config;
