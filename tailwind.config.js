export default {
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "sans-serif"],
        mono: ['"DM Mono"', "monospace"],
      },
      animation: {
        fadeUp: "fadeUp 0.4s ease both",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
};