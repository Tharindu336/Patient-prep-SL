/**
 * Lexend — designed for reading ease; one family, four weights.
 * Android can't synthesise weights for custom fonts, so each weight maps to its own file
 * (see components/Text.tsx, which applies this mapping to every Text in the app).
 */
export const fontFamilies = {
  regular: "Lexend_400Regular",
  medium: "Lexend_500Medium",
  semibold: "Lexend_600SemiBold",
  bold: "Lexend_700Bold"
} as const;

export function familyForWeight(weight?: string | number) {
  const w = Number(weight ?? 400) || (weight === "bold" ? 700 : 400);
  if (w >= 700) return fontFamilies.bold;
  if (w >= 600) return fontFamilies.semibold;
  if (w >= 500) return fontFamilies.medium;
  return fontFamilies.regular;
}

// Modular scale (~1.2) on a 16px base; generous line-heights for older readers.
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: "700" as const, letterSpacing: -0.6 },
  headline: { fontSize: 26, lineHeight: 34, fontWeight: "700" as const, letterSpacing: -0.4 },
  title: { fontSize: 20, lineHeight: 28, fontWeight: "600" as const, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 25, fontWeight: "500" as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" as const },
  small: { fontSize: 14, lineHeight: 20, fontWeight: "400" as const },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "600" as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "500" as const }
};
