/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        jb: {
          cyan: '#00B2D2',         /* Signature Cyan */
          cyanHover: '#009CB8',    /* Richer cyan shade for interactions */
          darkBg: '#0F161C',       /* Luxurious deep slate charcoal */
          darkCard: '#18232C',     /* Secondary container shade */
          lightBg: '#FAF9F6',      /* Warm premium ivory sheet */
          cardBg: '#FFFFFF',       /* Crisp white container */
          border: '#E2E8F0',       /* Soft elegant divider line */
          textDark: '#1E293B',     /* Sleek body text */
          textMuted: '#64748B'     /* Medium-contrast informational text */
        }
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        montserrat: ['Montserrat', 'sans-serif']
      }
    },
  },
  plugins: [],
}
