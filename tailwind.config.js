export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1A3C6E",
        gold: "#C9A84C",
        canvas: "#0F1724",
        panel: "#1C2940",
        field: "#243352",
        textMain: "#F0F4FF",
        textSoft: "#8A9BBE",
        success: "#27AE60",
        danger: "#E74C3C"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"]
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(39,174,96,.45)" },
          "50%": { boxShadow: "0 0 0 7px rgba(39,174,96,0)" }
        },
        typingBounce: {
          "0%, 80%, 100%": { transform: "translateY(0)", opacity: ".45" },
          "40%": { transform: "translateY(-4px)", opacity: "1" }
        }
      },
      animation: {
        pulseGlow: "pulseGlow 1.8s infinite",
        typingBounce: "typingBounce 1.2s infinite"
      }
    }
  },
  plugins: []
};
