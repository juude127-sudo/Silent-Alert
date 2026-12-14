/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        "primary-pressed": "hsl(var(--primary-pressed))",
        secondary: "hsl(var(--secondary))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        border: "hsl(var(--border))",
        contrast: "hsl(var(--contrast))",
        "contrast-foreground": "hsl(var(--contrast-foreground))",
        ring: "hsl(var(--ring))"
      },
      boxShadow: {
        card: "0 10px 30px -18px rgb(15 23 42 / 0.28)"
      }
    }
  },
  plugins: []
};