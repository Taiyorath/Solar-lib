import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#070809",
        surface: {
          DEFAULT: "#0D1114",
          elevated: "#151A1F",
          subtle: "#101418",
          border: "#1C242B",
          highlight: "#2A3640",
        },
        text: {
          primary: "#F1F3F2",
          secondary: "#A3ADA9",
          muted: "#7F8988",
          dim: "#4E5756",
        },
        node: {
          website: "#38BDF8",
          github: "#A78BFA",
          documentation: "#34D399",
          article: "#FBBF24",
          video: "#F87171",
          tool: "#FB923C",
          image: "#EC4899",
          component: "#6366F1",
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
};
export default config;
