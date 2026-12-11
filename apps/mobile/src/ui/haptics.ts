import * as Haptics from "expo-haptics";

/** Light tactile confirmation; never throws (some devices have no vibrator). */
export const tap = () => void Haptics.selectionAsync().catch(() => undefined);
export const success = () =>
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
export const warn = () =>
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
