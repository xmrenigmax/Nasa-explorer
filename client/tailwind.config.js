/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cosmic: {
          primary: '#0f0f23',
          secondary: '#1a1a2e', 
          accent: '#4cc9f0'
        }
      },
      backgroundImage: {
        'space-gradient': 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)',
        'nebula': 'radial-gradient(circle, #4cc9f0 0%, #4361ee 50%, #3a0ca3 100%)'
      },
      fontFamily: {
        'orbitron': ['Orbitron', 'monospace'],
        'space-grotesk': ['Space Grotesk', 'sans-serif']
      }
    },
  },
  plugins: [],
}