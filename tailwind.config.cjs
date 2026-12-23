/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        h1: ["43.9px", { lineHeight: "1.12", letterSpacing: "-0.02em" }],
        h2: ["35.2px", { lineHeight: "1.16", letterSpacing: "-0.015em" }],
        h3: ["28.1px", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        h4: ["22.5px", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
        h5: ["22.5px", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
        h6: ["22.5px", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
        body: ["18px", { lineHeight: "1.5" }],
        caption: ["18.4px", { lineHeight: "1.45" }],
        tiny: ["16px", { lineHeight: "1.4" }],
        xs: ["16px", { lineHeight: "1.4" }],
        sm: ["16px", { lineHeight: "1.4" }],
        base: ["18px", { lineHeight: "1.5" }],
        lg: ["18px", { lineHeight: "1.5" }],
        xl: ["22.5px", { lineHeight: "1.25" }],
        "2xl": ["28.1px", { lineHeight: "1.2" }],
        "3xl": ["35.2px", { lineHeight: "1.16" }],
        "4xl": ["43.9px", { lineHeight: "1.12" }],
        "5xl": ["43.9px", { lineHeight: "1.12" }],
        "6xl": ["43.9px", { lineHeight: "1.12" }],
        "7xl": ["43.9px", { lineHeight: "1.12" }],
        "8xl": ["43.9px", { lineHeight: "1.12" }],
        "9xl": ["43.9px", { lineHeight: "1.12" }],
      },
    },
  },
  plugins: [],
};
