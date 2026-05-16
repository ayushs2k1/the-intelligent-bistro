/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bistro: {
          // ─── Page surfaces (warm paper) ───
          bone: "#F3ECDF",
          boneDeep: "#EAE0CD",
          cream: "#FAF6EE",
          creamWarm: "#F6EFE1",
          ivory: "#FFFEFB",
          // ─── Ink (text + dark backgrounds) ───
          ink: "#1C1611",
          inkSoft: "#3D342B",
          stone: "#8A7E6E",
          stoneLight: "#B8AE9C",
          rule: "rgba(28,22,17,0.10)",
          ruleStrong: "rgba(28,22,17,0.22)",
          // ─── Accents ───
          bordeaux: "#6B1F2C",
          bordeauxDeep: "#4F1620",
          cognac: "#B36A2E",
          sage: "#4D6951",
          beurre: "#E8C97A",
          // Legacy aliases (so any leftover refs still resolve)
          bg: "#F3ECDF",
          surface: "#FAF6EE",
          card: "#FAF6EE",
          line: "rgba(28,22,17,0.10)",
          accent: "#6B1F2C",
          accentDim: "#4F1620",
          muted: "#8A7E6E",
          text: "#1C1611",
        },
      },
      fontFamily: {
        // Serif for editorial titles (italic preferred)
        display: ["InstrumentSerif_400Regular"],
        displayItalic: ["InstrumentSerif_400Regular_Italic"],
        // Body — Geist is a clean modern sans
        sans: ["Geist_400Regular"],
        sansMed: ["Geist_500Medium"],
        sansSemi: ["Geist_600SemiBold"],
        sansBold: ["Geist_700Bold"],
      },
    },
  },
  plugins: [],
};
