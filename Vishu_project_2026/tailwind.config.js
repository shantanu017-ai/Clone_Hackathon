/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--site-bg)",
        ink: "var(--site-fg)",
        surface: "var(--site-surface)",
        "surface-alt": "var(--site-surface-alt)",
        "surface-soft": "var(--site-surface-soft)",
        glass: "var(--site-glass)",
        line: "var(--site-border)",
        "line-soft": "var(--site-line-soft)",
        muted: "var(--site-muted)",
        accent: "var(--site-accent)",
        "accent-2": "var(--site-accent-2)",
        "accent-soft": "var(--site-accent-soft)",
        "accent-softer": "var(--site-accent-softer)",
        "on-accent": "var(--site-on-accent)",
        l1: "var(--site-l1)",
        l2: "var(--site-l2)",
        l3: "var(--site-l3)",
        l4: "var(--site-l4)",
        l5: "var(--site-l5)",
      },
      fontFamily: {
        sans: ["Newsreader", "Georgia", "serif"],
        serif: ["Newsreader", "Georgia", "serif"],
        display: ["Newsreader", "Georgia", "serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        card: "calc(var(--site-radius, 14px) + 4px)",
        field: "max(8px, calc(var(--site-radius, 14px) - 6px))",
        pill: "999px",
      },
      boxShadow: {
        panel: "var(--site-shadow)",
        float: "0 30px 70px -40px rgba(18,33,58,0.45)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scan: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(220%)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        trace: {
          "0%": { strokeDashoffset: "240" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      animation: {
        rise: "rise 0.4s ease-out both",
        scan: "scan 2.6s linear infinite",
        blink: "blink 1.6s ease-in-out infinite",
        trace: "trace 4s linear infinite",
      },
    },
  },
  plugins: [],
};