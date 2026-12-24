/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/rms/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          600: "#16a34a",
          700: "#15803d",
          800: "#14532d",
        },
        alert: {
          error: { bg: "#fee2e2", border: "#fca5a5", text: "#991b1b" },
          warning: { bg: "#fef3c7", border: "#fcd34d", text: "#92400e" },
          success: { bg: "#dcfce7", border: "#a7f3d0", text: "#065f46" },
        },
      },
    },
  },
  plugins: [],
};
