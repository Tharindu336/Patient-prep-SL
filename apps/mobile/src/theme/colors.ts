/**
 * "Clinic calm" palette — light blue, high legibility, AA contrast for text on its intended surface.
 * Key names are shared by the light and dark themes; screens read them through useAppTheme().
 */
export const colors = {
  background: "#EEF6FC", // sky mist
  backgroundDeep: "#DDEEFB", // gradient end for immersive headers
  surface: "#FFFFFF", // paper
  surfaceSoft: "#F5FAFE", // input wells, quiet rows
  surfaceRaised: "#FFFFFF",

  primary: "#1A73C8", // lagoon blue (4.9:1 on white)
  primaryDark: "#0F4F8F", // pressed / text on tint
  primaryLight: "#D8ECFB", // pale sky tint
  primaryGlow: "#5AB0F2", // gradient highlight

  secondary: "#0E9F94", // care teal — completion
  secondarySoft: "#D5F3EF",

  coachTint: "#E6F3FD",
  alertRed: "#D93B42",
  errorSoft: "#FDECEC",
  warning: "#B86E00",
  warningSoft: "#FFF3DC",

  textMain: "#0E2A47", // ink navy
  textMuted: "#4E6780", // 5.7:1 on white
  textFaint: "#7F95AA",

  border: "#D3E5F4",
  borderStrong: "#A9CBE8",
  shadow: "#1A5C9E",
  overlay: "rgba(14, 42, 71, 0.45)",
  white: "#FFFFFF"
};

export type ThemeColors = typeof colors;
