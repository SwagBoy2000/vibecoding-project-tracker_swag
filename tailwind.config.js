/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // The Block design tokens: see DESIGN.md §2
        brand: {
          primary: '#D4AF37', // chain gold
          accent: '#E8B4A2',  // rose gold
        },
        surface: {
          page: '#0B0B0C',   // blacktop
          card: '#16161A',   // velvet
          border: '#26262C', // card borders
        },
        text: {
          primary: '#F2EFE9', // bone
          muted: '#8A8A93',   // smoke
        },
        type: {
          feature: '#E6B422', // 24k gold
          bug: '#D0151F',     // blood red
        },
        due: {
          safe: '#94A3B8',    // chill slate
          warning: '#F97316', // orange (kept apart from the gold feature color)
          overdue: '#EF4444', // alarm red (brighter than the blood-red bug color)
          neutral: '#D8A7B1', // light dusty rose (done)
        },
        // Legacy aliases kept so existing starter code keeps working
        feature: '#E6B422',
        bug: '#D0151F',
      },
      // Toasts fade in over 200 ms: the only animation allowed (DESIGN.md §7).
      keyframes: {
        'toast-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        'toast-in': 'toast-in 200ms ease-out',
      },
      fontFamily: {
        gothic: ['"UnifrakturMaguntia"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
