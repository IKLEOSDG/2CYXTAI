/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f1423",
        panel: "#121a31",
        line: "#2c3a63",
        neon: "#43f3ff",
        flame: "#ff7d66",
        peach: "#ffd5a2"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(67,243,255,0.35), 0 12px 35px rgba(3,13,45,0.45)"
      },
      fontFamily: {
        display: ["'Noto Sans SC'", "'Segoe UI'", "sans-serif"]
      }
    }
  },
  plugins: []
};
