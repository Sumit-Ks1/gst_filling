/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "#121212",
        foreground: "#ffffff",
        primary: {
          DEFAULT: "#f0c75e",
          foreground: "#121212",
        },
        secondary: {
          DEFAULT: "#d4af37",
          foreground: "#121212",
        },
        accent: {
          DEFAULT: "#b8860b",
          foreground: "#ffffff",
        },
        muted: {
          DEFAULT: "#1e1e1e",
          foreground: "#a0a0a0",
        },
        card: {
          DEFAULT: "#1a1a1a",
          foreground: "#ffffff",
        },
      },
      borderRadius: {
        lg: "0.5rem",
        md: "calc(0.5rem - 2px)",
        sm: "calc(0.5rem - 4px)",
      },
      keyframes: {
        "glow": {
          "0%, 100%": { boxShadow: "0 0 20px #f0c75e, 0 0 40px #f0c75e" },
          "50%": { boxShadow: "0 0 30px #d4af37, 0 0 60px #d4af37" },
        },
      },
      animation: {
        "glow": "glow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
}
