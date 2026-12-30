import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './features/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F5',
        alabaster: '#F3EFE9',
        espresso: '#1C1917',
        charcoal: '#292524',
        stone: '#78716C',
        sand: '#E7E0D6',
        gold: '#9A7B4F',
        'gold-dark': '#7D623B',
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
