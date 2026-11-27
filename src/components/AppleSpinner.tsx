import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

export default function AppleSpinner({
  size = 28,
  color = "#8E8E93",
}: {
  size?: number;
  color?: string;
}) {
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1000,
        easing: (t) => Math.floor(t * 12) / 12, // Classic 12-step Apple tick motion
        useNativeDriver: true,
      })
    );
    animation.start();

    return () => animation.stop();
  }, [spinAnim]);

  const rotate = spinAnim.interpolate({
    inputRange:[0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const spokes = Array.from({ length: 12 });
  const barWidth = size * 0.09;
  const barHeight = size * 0.28;

  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        justifyContent: "center",
        alignItems: "center",
        transform: [{ rotate }],
      }}
    >
      {spokes.map((_, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            width: barWidth,
            height: barHeight,
            borderRadius: barWidth / 2,
            backgroundColor: color,
            opacity: (i + 1) / 12,
            transform: [
              { rotate: `${i * 30}deg` },
              { translateY: -(size / 2 - barHeight / 2) },
            ],
          }}
        />
      ))}
    </Animated.View>
  );
}
