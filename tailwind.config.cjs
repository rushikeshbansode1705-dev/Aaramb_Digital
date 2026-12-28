// Only needed if you add new Tailwind classes to public/index.html. Rebuild styles.css with:
//   npx tailwindcss@3.4.17 -c tailwind.config.cjs -o public/styles.css --minify
module.exports = {
  content: ['./public/index.html'],
  theme: { extend: {
    colors: {
      navy: '#14143C', saffron: '#FFB22E', ember: '#B83A12', mist: '#EAF5FC',
      wa: '#22B455', 'wa-dark': '#15803D'
    },
    fontFamily: {
      display: ['"Anek Latin"', '"Anek Devanagari"', 'system-ui', 'sans-serif'],
      sans: ['Mukta', 'system-ui', 'sans-serif'],
      mr: ['"Anek Devanagari"', 'Mukta', 'sans-serif']
    }
  } }
};
