/** @type {import('tailwindcss').Config} */
// Every colour is sampled from the kiosk itself (Facebook profile + cover photos).
module.exports = {
  content: ['./*.html', './assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        // ink – the shaded front of the kiosk at dusk (#235472 in the profile photo), pulled towards teal for text
        ink: { DEFAULT: '#12343d', soft: '#3b5a61', faint: '#647e83' },
        // action – the blue kiosk doors (#058caf), deepened so white text passes 4.5:1. Calls, quotes and links only.
        action: { DEFAULT: '#04708c', dark: '#035a71', light: '#058caf' },
        // wall – the mint-green kiosk walls (#8dc5b7); used for grounds and blocks
        wall: { DEFAULT: '#8dc5b7', light: '#d3ebe3', faint: '#eef6f2', deep: '#5c9e8e' },
        // sun – the yellow soft-serve and the yellow float hanging at the kiosk door (cover photo); the sun, markers, "Book a party"
        sun: { DEFAULT: '#f6b532', light: '#fcd57a', deep: '#a8650a' },
        // accent – the red kilim tablecloths inside (#aa082f); used rarely
        accent: { DEFAULT: '#b3203a' },
        // dusk – the evening ground for the hero foot and footer
        dusk: { DEFAULT: '#0f2c35', mid: '#1b4651' },
      },
      fontFamily: {
        display: ['Caprasimo', 'Cooper Black', 'Georgia', 'serif'],
        sans: ['"Onest Variable"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        hand: ['"Gochi Hand"', '"Comic Sans MS"', 'cursive'],
      },
      maxWidth: { site: '78rem' },
    },
  },
  plugins: [],
};
