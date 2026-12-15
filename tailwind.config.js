/** @type {import('tailwindcss').Config} */
// Token desain Jalan Korea: mint, arang, krem, peach, lavender. Huruf Poppins + Noto Sans KR.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mint: { DEFAULT: '#48BCA2', dark: '#2F9A83', soft: '#E3F5EF', line: '#BFE7DA' },
        ink: { DEFAULT: '#242528', soft: '#5E5B57', mute: '#9A958E' },
        cream: { DEFAULT: '#FAF7F2', deep: '#F3EEE5' },
        peach: { DEFAULT: '#FFB299', dark: '#EE7D5C', soft: '#FFEDE5' },
        lav: { DEFAULT: '#D8CFF2', dark: '#7D6BC0', soft: '#F2EEFC' },
        line: '#ECE6DC',
        // nama lama dipetakan ke mint agar layar lama ikut berubah warna
        brand: { 50: '#E3F5EF', 100: '#C9ECDF', 500: '#48BCA2', 600: '#48BCA2', 700: '#2F9A83', 900: '#E3F5EF' },
      },
      fontFamily: { sans: ['Poppins', '"Noto Sans KR"', 'system-ui', 'sans-serif'], kr: ['"Noto Sans KR"', 'Poppins', 'system-ui', 'sans-serif'] },
      borderRadius: { card: '16px' },
      boxShadow: { card: '0 2px 10px rgba(36,37,40,.05)', pop: '0 18px 50px rgba(36,37,40,.25)' },
    },
  },
  plugins: [],
};
