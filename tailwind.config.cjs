// Only needed if you add new Tailwind classes to public/index.html. Rebuild styles.css with:
//   npx tailwindcss@3.4.17 -c tailwind.config.cjs -o public/styles.css --minify
module.exports = {
  content: ['./public/index.html'],
  theme: { extend: {
    colors: {
      navy: '#0F172A', saffron: '#D97706', ember: '#B45309', mist: '#F8FAFC',
      wa: '#16A34A', 'wa-dark': '#15803D'
    },
    fontFamily: {
      display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      sans: ['Inter', 'system-ui', 'sans-serif'],
      mr: ['"Noto Sans Devanagari"', 'Inter', 'sans-serif']
    }
  } }
};
