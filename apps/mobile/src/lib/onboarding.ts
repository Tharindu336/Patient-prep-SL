import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "patientprep.onboardingSeen";

export async function hasSeenOnboarding() {
  try {
    return (await AsyncStorage.getItem(KEY)) === "1";
  } catch {
    return false;
  }
}

export async function markOnboardingSeen() {
  await AsyncStorage.setItem(KEY, "1").catch(() => undefined);
}
