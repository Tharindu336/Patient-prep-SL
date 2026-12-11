import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useAppTheme } from "../theme/themeStore";
import { Text } from "./Text";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  value: number; // 0-100
  size?: number;
  stroke?: number;
  onDark?: boolean;
  caption?: string;
};

/** The app's one orchestrated motion: the ring fills to the current readiness on mount/change. */
export function ProgressRing({ value, size = 104, stroke = 10, onDark = false, caption = "ready" }: Props) {
  const { colors } = useAppTheme();
  const progress = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(clamped);
      return;
    }
    Animated.timing(progress, {
      toValue: clamped,
      duration: 1100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false
    }).start();
  }, [clamped, progress, reduceMotion]);

  const dashOffset = progress.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0]
  });

  const track = onDark ? "rgba(255,255,255,0.28)" : colors.primaryLight;
  const fill = clamped === 100 ? colors.secondary : onDark ? colors.white : colors.primary;

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Preparation ${clamped} percent ${caption}`}
    >
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={track} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={fill}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text variant="title" style={{ color: onDark ? colors.white : colors.textMain, fontWeight: "700" }}>
          {clamped}%
        </Text>
        <Text variant="caption" style={{ color: onDark ? "rgba(255,255,255,0.85)" : colors.textMuted }}>
          {caption}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center"
  }
});
