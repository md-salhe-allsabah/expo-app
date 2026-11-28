/** @type {import('tailwindcss').Config} */
module.exports = {
  // Make sure "./src/**/*" is included here!
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        instrument: ["InstrumentSerif-Regular"],
        "instrument-italic": ["InstrumentSerif-Italic"],
      },
    },
  },
  plugins: [],
  darkMode: "media",
};
