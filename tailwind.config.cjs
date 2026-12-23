/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontSize: {
        h1: ["54.9px", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        h2: ["43.9px", { lineHeight: "1.12", letterSpacing: "-0.02em" }],
        h3: ["35.2px", { lineHeight: "1.16", letterSpacing: "-0.015em" }],
        h4: ["28.1px", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        h5: ["22.5px", { lineHeight: "1.25", letterSpacing: "-0.01em" }],
        body: ["18px", { lineHeight: "1.5" }],
        caption: ["14.4px", { lineHeight: "1.45" }],
        tiny: ["11.5px", { lineHeight: "1.4" }],
        xs: ["11.5px", { lineHeight: "1.4" }],
        sm: ["14.4px", { lineHeight: "1.45" }],
        base: ["18px", { lineHeight: "1.5" }],
        lg: ["18px", { lineHeight: "1.5" }],
        xl: ["22.5px", { lineHeight: "1.25" }],
        "2xl": ["28.1px", { lineHeight: "1.2" }],
        "3xl": ["35.2px", { lineHeight: "1.16" }],
        "4xl": ["43.9px", { lineHeight: "1.12" }],
        "5xl": ["54.9px", { lineHeight: "1.08" }],
      },
    },
  },
  plugins: [],
};
