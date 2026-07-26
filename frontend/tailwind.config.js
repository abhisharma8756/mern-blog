/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F5EF',
        ink: '#1A1B18',
        forest: {
          50: '#EAF2ED',
          100: '#CBE0D3',
          400: '#3E8C6E',
          500: '#1F5C4B',
          600: '#184A3D',
          700: '#123A30'
        },
        gold: {
          400: '#D9B36C',
          500: '#C9A15A'
        }
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
