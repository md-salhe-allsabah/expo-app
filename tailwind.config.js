/** @type {import('tailwindcss').Config} */
module.exports = {
  // Make sure "./src/**/*" is included here!
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
  darkMode: "media",
};
