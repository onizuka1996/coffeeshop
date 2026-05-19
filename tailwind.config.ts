import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        coffee: {
          50: "#faf7f2",
          100: "#f2e9da",
          200: "#e5d1b6",
          300: "#d5b088",
          400: "#c4915f",
          500: "#ae7541",
          600: "#8e5b33",
          700: "#6f4529",
          800: "#51331f",
          900: "#352015"
        }
      }
    }
  },
  plugins: [typography]
} satisfies Config;

