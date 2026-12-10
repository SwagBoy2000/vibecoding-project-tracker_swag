/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // SwagTrack design tokens: see DESIGN.md §2
        brand: {
          primary: '#D4AF37', // chain gold
          accent: '#7DD3FC',  // ice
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
          feature: '#22C55E', // money green
          bug: '#F43F5E',     // siren red
        },
        due: {
          safe: '#94A3B8',    // chill slate
          warning: '#F59E0B', // amber
          overdue: '#DC2626', // red
          neutral: '#52525B', // zinc (done)
        },
        // Legacy aliases kept so existing starter code keeps working
        feature: '#22C55E',
        bug: '#F43F5E',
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
