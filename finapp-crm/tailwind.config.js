/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: "#0A0A0F",
          card: "#13131C",
          elevated: "#1A1A26",
          border: "#252535",
        },
        accent: {
          primary: "#8B7DFF",
          secondary: "#A594FF",
          tertiary: "#FF9F40",
          success: "#22C55E",
          danger: "#EF4444",
          warning: "#F59E0B",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 30px rgba(139, 125, 255, 0.15)",
        "glow-orange": "0 0 30px rgba(255, 159, 64, 0.15)",
      },
    },
  },
  plugins: [],
};
