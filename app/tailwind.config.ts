import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        ink: "#090d16",
        panel: "#0c101b",
      },
      boxShadow: {
        brand: "0 0 20px rgba(99, 102, 241, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
