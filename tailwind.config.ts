import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#f7f3ee",
          50: "#faf8f5",
          100: "#f7f3ee",
          200: "#efe7da",
          300: "#e6ddd0",
        },
        ink: {
          DEFAULT: "#2c3e3b",
          soft: "#5a6663",
          faint: "#8b7f72",
          line: "#e6ddd0",
        },
        seal: {
          DEFAULT: "#a0794c",
          deep: "#7a5a35",
          vermilion: "#c4704a",
        },
        bamboo: "#7a9e7b",
        clay: "#c4704a",
      },
      fontFamily: {
        kai: ["KaiTi", "STKaiti", "FangSong", "STFangsong", "serif"],
        song: ["Noto Serif SC", "Source Han Serif SC", "serif"],
        sans: ["PingFang SC", "Noto Sans SC", "Microsoft YaHei", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
      letterSpacing: {
        title: "0.15em",
        data: "0.06em",
      },
      boxShadow: {
        paper: "0 1px 0 rgba(0,0,0,0.04), 0 2px 6px rgba(40,30,20,0.04)",
        seal: "0 0 0 1.5px rgba(196,112,74,0.7) inset",
      },
      keyframes: {
        "ink-spread": {
          "0%": { transform: "scale(0.92)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "seal-stamp": {
          "0%": { transform: "scale(1.6) rotate(-12deg)", opacity: "0" },
          "60%": { transform: "scale(0.94) rotate(-4deg)", opacity: "0.95" },
          "100%": { transform: "scale(1) rotate(-6deg)", opacity: "0.9" },
        },
        "breathe": {
          "0%,100%": { opacity: "0.55" },
          "50%": { opacity: "0.85" },
        },
      },
      animation: {
        "ink-spread": "ink-spread 600ms ease-out",
        "seal-stamp": "seal-stamp 380ms cubic-bezier(.2,.7,.3,1.2)",
        "breathe": "breathe 3.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
