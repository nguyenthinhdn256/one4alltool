import type { Config } from "tailwindcss";

export default {
  content: ["./src/renderer/index.html", "./src/renderer/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "#1f2937",
        background: "#0b1220",
        foreground: "#e5e7eb",
        muted: "#111827",
        accent: "#1d4ed8",
        success: "#16a34a",
        warning: "#f59e0b",
        danger: "#dc2626"
      }
    }
  },
  plugins: []
} satisfies Config;
