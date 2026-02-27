/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  safelist: [
    // Dynamic color classes used in Dashboard, RequirementStudio, etc.
    {
      pattern:
        /text-(cyan|purple|emerald|amber|red|orange|yellow|blue|green|slate)-(300|400|500)/,
    },
    {
      pattern:
        /bg-(cyan|purple|emerald|amber|red|orange|yellow|blue|green|slate)-(500)\/(5|10|15|20)/,
    },
    {
      pattern:
        /border-(cyan|purple|emerald|amber|red|orange|yellow|blue|green|slate)-(500)\/(20|30|40|50|60)/,
    },
    {
      pattern:
        /via-(cyan|purple|emerald|amber|red|orange|yellow|blue|green)-(400)/,
    },
    { pattern: /shadow-(cyan|emerald|purple|amber|red)/ },
  ],
  theme: {
    extend: {
      colors: {
        forge: {
          50: "#f0fdff",
          100: "#e0fafe",
          200: "#baf5fd",
          300: "#7eedfa",
          400: "#38ddf4",
          500: "#0ec4e0",
          600: "#039bbe",
          700: "#0a7a99",
          800: "#0e627d",
          900: "#105269",
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', "monospace"],
        display: ['"Orbitron"', "sans-serif"],
        body: ['"Exo 2"', "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        glow: "glow 2s ease-in-out infinite alternate",
        scan: "scan 2s linear infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px #06b6d4, 0 0 10px #06b6d4" },
          "100%": {
            boxShadow: "0 0 10px #06b6d4, 0 0 30px #06b6d4, 0 0 60px #06b6d4",
          },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
