/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: { xl: '1240px', '2xl': '1240px' },
    },
    extend: {
      colors: {
        ink: '#0D0D0D', // near-black text/surfaces (softer than pure #000)
        paper: '#FFFFFF',
        cloud: '#F2F0F1', // section backgrounds
        line: '#E4E4E4', // hairline borders
        accent: '#FF3333', // discount / sale red
        gold: '#FFC633', // rating stars
      },
      fontFamily: {
        display: ['"Archivo"', 'sans-serif'],
        body: ['"Poppins"', 'sans-serif'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      maxWidth: {
        content: '1240px',
      },
    },
  },
  plugins: [],
};
