// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/app/**/*.{ts,tsx}',
    './src/lib/**/*.{ts,tsx}',
    './src/config/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Mika design system palette ─────────────────────────────────────
        blush: {
          DEFAULT: '#F7B7C3',
          foreground: '#4A2E4F',
          tint: '#FFECEE',
        },
        cream: '#FFF9F3',
        mint: {
          DEFAULT: '#BFE3D0',
          foreground: '#163629',
          tint: '#D5F9E6',
        },
        butter: {
          DEFAULT: '#FFE29A',
          foreground: '#3D2E00',
          tint: '#FFEFCF',
        },
        plum: {
          DEFAULT: '#4A2E4F',
          dark: '#2E1B32',
          light: '#735477',
        },
        rose: {
          DEFAULT: '#82505B',
          deep: '#82505B',
        },
        outline: {
          DEFAULT: '#8D6C91',
          variant: '#F2DEE0',
        },

        // ── shadcn/ui CSS variable tokens (mapped in globals.css) ──────────
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary) / <alpha-value>)',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive) / <alpha-value>)',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent) / <alpha-value>)',
          foreground: 'hsl(var(--accent-foreground))',
          light: '#FFECEE',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },

        // ── Legacy aliases kept so existing screens keep working ───────────
        brand: {
          DEFAULT: '#4A2E4F',
          dark: '#2E1B32',
          light: '#FFECEE',
          muted: '#FFECEE',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          page: '#FFF9F3',
          border: '#F2DEE0',
          hover: '#F6F0EA',
          container: '#F6F0EA',
          high: '#E7E2DC',
        },
        status: {
          success: '#2D4D3F',
          warning: '#B7791F',
          error: '#BA1A1A',
          info: '#82505B',
        },
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '16px',
        md: '16px',
        lg: '20px',
        xl: '24px',
        '2xl': '28px',
        '3xl': '32px',
        full: '9999px',
      },
      fontFamily: {
        sans: ['var(--font-nunito)', 'Nunito', 'system-ui', 'sans-serif'],
        heading: ['var(--font-fredoka)', 'Fredoka', 'system-ui', 'sans-serif'],
        display: ['var(--font-fredoka)', 'Fredoka', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['38px', { lineHeight: '44px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'display-lg-mobile': ['30px', { lineHeight: '36px', letterSpacing: '-0.2px', fontWeight: '600' }],
        'headline-lg': ['28px', { lineHeight: '34px', letterSpacing: '-0.15px', fontWeight: '600' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['18px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'title-sm': ['15px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'body-md': ['14px', { lineHeight: '21px', letterSpacing: '0px', fontWeight: '500' }],
        'body-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-lg': ['15px', { lineHeight: '20px', letterSpacing: '0.2px', fontWeight: '700' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.3px', fontWeight: '700' }],
      },
      boxShadow: {
        sm: '0 2px 8px rgba(74, 46, 79, 0.05)',
        DEFAULT: '0 8px 24px rgba(74, 46, 79, 0.06)',
        md: '0 6px 16px rgba(74, 46, 79, 0.07)',
        lg: '0 12px 32px rgba(74, 46, 79, 0.08)',
        xl: '0 20px 48px rgba(74, 46, 79, 0.12)',
        soft: '0 8px 24px rgba(74, 46, 79, 0.06)',
        'soft-lg': '0 16px 40px rgba(74, 46, 79, 0.10)',
      },
      transitionTimingFunction: {
        gentle: 'cubic-bezier(0.2, 0, 0, 1)',
      },
      transitionDuration: {
        '150': '150ms',
        '250': '250ms',
      },
      screens: {
        xs: '480px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1400px',
      },
      maxWidth: {
        container: '1280px',
      },
      height: {
        '13': '52px',
        '9': '36px',
      },
      spacing: {
        '13': '52px',
        '18': '72px',
        page: '20px',
        section: '40px',
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 150ms ease-out',
        'slide-in-right': 'slide-in-right 250ms cubic-bezier(0.2, 0, 0, 1)',
        'rise-in': 'rise-in 250ms cubic-bezier(0.2, 0, 0, 1)',
        'banner-in': 'banner-in 550ms cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'rise-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'banner-in': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
          },
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
