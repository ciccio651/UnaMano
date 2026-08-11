/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'display': ['Geist', 'system-ui', 'sans-serif'],
        'sans':    ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#006948',
          container: '#00855d',
          fixed: '#85f8c4',
          'fixed-dim': '#68dba9',
        },
        secondary: {
          DEFAULT: '#9d4300',
          container: '#fd761a',
          fixed: '#ffdbca',
        },
        tertiary: {
          DEFAULT: '#9b3e3b',
          container: '#ba5551',
        },
        surface: {
          DEFAULT: '#f5fbf5',
          dim: '#d5dcd6',
          bright: '#f5fbf5',
          'container-lowest': '#ffffff',
          'container-low': '#eff5ef',
          'container': '#e9efe9',
          'container-high': '#e4eae4',
          'container-highest': '#dee4de',
        },
        'on-surface': '#171d19',
        'on-surface-variant': '#3d4a42',
        outline: {
          DEFAULT: '#6d7a72',
          variant: '#bccac0',
        },
        background: '#f5fbf5',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
