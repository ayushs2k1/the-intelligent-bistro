import { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";

// Three dots that bounce in sequence — matches the Margaux .typing-dots
// keyframe (0/60/100: rest, 30: lifted 4px + opaque), staggered by 150ms.
export function TypingDots({
  color = "#8A7E6E",
  size = 6,
  gap = 4,
}: {
  color?: string;
  size?: number;
  gap?: number;
}) {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const cycleMs = 1200;
    const makeLoop = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: 1,
            duration: cycleMs * 0.3,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: cycleMs * 0.3,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(cycleMs * 0.4 - delay),
        ]),
      );
    const a1 = makeLoop(dot1, 0);
    const a2 = makeLoop(dot2, 150);
    const a3 = makeLoop(dot3, 300);
    a1.start();
    a2.start();
    a3.start();
    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [dot1, dot2, dot3]);

  const dotStyle = (v: Animated.Value) => ({
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: color,
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
    transform: [
      {
        translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }),
      },
    ],
  });

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap,
        // Reserve vertical room so dots can lift without resizing the bubble.
        paddingVertical: 4,
      }}
    >
      <Animated.View style={dotStyle(dot1)} />
      <Animated.View style={dotStyle(dot2)} />
      <Animated.View style={dotStyle(dot3)} />
    </View>
  );
}
