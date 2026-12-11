import React, { useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ClipboardList, HeartPulse, Languages, Lock, MessageCircleHeart, Pill, ShieldCheck, Stethoscope } from "lucide-react-native";
import { markOnboardingSeen } from "../src/lib/onboarding";
import { spacing } from "../src/theme/spacing";
import { elevation } from "../src/theme/shadows";
import { useAppTheme } from "../src/theme/themeStore";
import { Button, Text } from "../src/ui";

type Slide = {
  title: string;
  body: string;
  main: React.ComponentType<{ size: number; color: string }>;
  orbit: Array<React.ComponentType<{ size: number; color: string }>>;
};

const slides: Slide[] = [
  {
    title: "Walk into your visit prepared",
    body: "Note your symptoms, medicines and questions at home, so nothing is forgotten in the consultation room.",
    main: ClipboardList,
    orbit: [Stethoscope, Pill, HeartPulse]
  },
  {
    title: "Your health notes stay on your phone",
    body: "Everything you record is encrypted on this device. Only your name and email are kept in your account.",
    main: ShieldCheck,
    orbit: [Lock, HeartPulse, ClipboardList]
  },
  {
    title: "A calm coach in your language",
    body: "Ask what to tell your doctor in English, සිංහල or தமிழ். The coach helps you prepare. It never diagnoses.",
    main: MessageCircleHeart,
    orbit: [Languages, Stethoscope, Pill]
  }
];

export default function Onboarding() {
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const scroller = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);
  const [pagerHeight, setPagerHeight] = useState(0);
  const last = index === slides.length - 1;

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== index) setIndex(next);
  }

  async function finish() {
    await markOnboardingSeen();
    router.replace("/auth");
  }

  function next() {
    if (last) {
      void finish();
      return;
    }
    scroller.current?.scrollTo({ x: width * (index + 1), animated: true });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient colors={[colors.backgroundDeep, colors.background]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.root}>
        <View style={styles.topBar}>
          <Text variant="subtitle" tone="primary" style={{ fontWeight: "700" }}>
            PatientPrep
          </Text>
          {!last ? (
            <Text variant="label" tone="muted" onPress={() => void finish()} accessibilityRole="button" suppressHighlighting>
              Skip
            </Text>
          ) : null}
        </View>

        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScroll}
          onLayout={(e) => setPagerHeight(e.nativeEvent.layout.height)}
          style={styles.root}
        >
          {slides.map((slide) => (
            <View key={slide.title} style={[styles.slide, { width, height: pagerHeight || undefined }]}>
              <Illustration slide={slide} />
              <View style={styles.copy}>
                <Text variant="display" accessibilityRole="header">
                  {slide.title}
                </Text>
                <Text variant="subtitle" tone="muted" style={{ fontWeight: "400" }}>
                  {slide.body}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.dots} accessibilityLabel={`Step ${index + 1} of ${slides.length}`}>
            {slides.map((slide, i) => (
              <View
                key={slide.title}
                style={[
                  styles.dot,
                  { backgroundColor: i === index ? colors.primary : colors.borderStrong, width: i === index ? 28 : 8 }
                ]}
              />
            ))}
          </View>
          <Button title={last ? "Get started" : "Next"} onPress={next} />
        </View>
      </SafeAreaView>
    </View>
  );
}

function Illustration({ slide }: { slide: Slide }) {
  const { colors } = useAppTheme();
  const Main = slide.main;
  const positions = [
    { top: 8, left: 18 },
    { top: 40, right: 4 },
    { bottom: 6, left: 52 }
  ];

  return (
    <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.halo, { backgroundColor: colors.primaryLight }]} />
      <LinearGradient
        colors={[colors.primaryGlow, colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.core, elevation(3, colors.shadow)]}
      >
        <Main size={64} color={colors.white} />
      </LinearGradient>
      {slide.orbit.map((Icon, i) => (
        <View
          key={i}
          style={[styles.satellite, positions[i], { backgroundColor: colors.surface, borderColor: colors.border }, elevation(1, colors.shadow)]}
        >
          <Icon size={24} color={colors.primary} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.screen,
    minHeight: 52
  },
  slide: {
    paddingHorizontal: spacing.screen,
    justifyContent: "center",
    gap: spacing.xl
  },
  copy: {
    gap: spacing.md
  },
  art: {
    width: 260,
    height: 260,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center"
  },
  halo: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.8
  },
  core: {
    width: 140,
    height: 140,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-6deg" }]
  },
  satellite: {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.lg,
    gap: spacing.lg
  },
  dots: {
    flexDirection: "row",
    gap: 6,
    alignSelf: "center"
  },
  dot: {
    height: 8,
    borderRadius: 4
  }
});
