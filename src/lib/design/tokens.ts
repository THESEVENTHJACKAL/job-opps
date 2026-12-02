// Mirrors the palette in the product PRD §8.1. Tailwind utilities are generated
// from the same values in globals.css @theme; this export keeps them available
// to TypeScript components and tests.
export const tokens = {
  color: {
    espresso: "#321C16",
    coffee: "#513025",
    caramel: "#B87945",
    gold: "#D6A64F",
    cream: "#F8F1E7",
    beige: "#E8D8C5",
    ink: "#2B211D",
    white: "#FFFFFF",
  },
} as const;

export type TokenColor = keyof typeof tokens.color;
