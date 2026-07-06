/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 卡通调色板
        grass: "#7CC53F",
        grassDark: "#5FA82C",
        grassDeep: "#2F5D2E",
        cream: "#FFFDF5",
        butter: "#FFF1B8",
        sun: "#FFD166",
        orange: "#FF8C42",
        pink: "#FF6B9D",
        sky: "#7EC8FF",
        berry: "#E63946",
        metal: "#8E9BB0",
        metalDark: "#5C6A7F",
      },
      fontFamily: {
        display: ['"Fredoka"', "system-ui", "sans-serif"],
        body: ['"Nunito"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        chunky: "0 6px 0 0 rgba(47, 93, 46, 0.35)",
        chunkySm: "0 4px 0 0 rgba(47, 93, 46, 0.35)",
        soft: "0 8px 24px -8px rgba(47, 93, 46, 0.35)",
        inset1: "inset 0 -4px 0 0 rgba(0,0,0,0.12)",
      },
      keyframes: {
        floatY: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        wobble: {
          "0%,100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        popIn: {
          "0%": { transform: "scale(0.7)", opacity: "0" },
          "60%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)" },
        },
        breathe: {
          "0%,100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.04)" },
        },
        spinSlow: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        floatY: "floatY 3s ease-in-out infinite",
        wobble: "wobble 2.5s ease-in-out infinite",
        popIn: "popIn 0.35s ease-out both",
        breathe: "breathe 3s ease-in-out infinite",
        spinSlow: "spinSlow 8s linear infinite",
      },
    },
  },
  plugins: [],
};
