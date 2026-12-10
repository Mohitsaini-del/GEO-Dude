/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.js", "./components/**/*.js", "./lib/**/*.js"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-space-grotesk)", "sans-serif"],
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      colors: {
        hw: {
          bg: "#F5F3EB",
          bg2: "#E9E6DC",
          surface: "#FFFFFF",
          ink: "#171717",
          muted: "#525252",
          blue: "#3155F5",
          yellow: "#F5E642",
          orange: "#FF8B36",
          mint: "#9BE8B2",
          coral: "#F05D52",
          lavender: "#C5B8FF",
        },
        flood: {
          low: "#29B56A",
          moderate: "#F2B93B",
          high: "#ED514A",
        },
        drought: {
          normal: "#29B56A",
          mild: "#F2CF52",
          moderate: "#FF9B3D",
          severe: "#EF654B",
          extreme: "#B72F40",
        },
      },
      boxShadow: {
        "neo-sm": "3px 3px 0px #171717",
        "neo": "4px 4px 0px #171717",
        "neo-lg": "6px 6px 0px #171717",
        "neo-blue": "4px 4px 0px #3155F5",
      },
      borderRadius: {
        "neo-badge": "6px",
        "neo-btn": "8px",
        "neo-card": "10px",
        "neo-panel": "14px",
      },
    },
  },
  plugins: [],
};
