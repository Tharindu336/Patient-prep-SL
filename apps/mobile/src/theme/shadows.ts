import { Platform, ViewStyle } from "react-native";

/** Blue-tinted elevation — softer and more "glassy" than grey shadows. */
export function elevation(level: 1 | 2 | 3, color: string): ViewStyle {
  const map = {
    1: { radius: 10, y: 4, opacity: 0.08, android: 2 },
    2: { radius: 18, y: 8, opacity: 0.12, android: 5 },
    3: { radius: 28, y: 14, opacity: 0.18, android: 10 }
  }[level];

  return Platform.select<ViewStyle>({
    android: { elevation: map.android, shadowColor: color },
    default: {
      shadowColor: color,
      shadowOpacity: map.opacity,
      shadowRadius: map.radius,
      shadowOffset: { width: 0, height: map.y }
    }
  })!;
}
