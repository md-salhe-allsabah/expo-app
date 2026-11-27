import { useEffect, useRef, useState } from "react";
import { Animated, LayoutChangeEvent, Pressable, Text, View } from "react-native";

type ToggleFormProps = {
  isRegistering: boolean;
  onToggle: () => void;
};

export default function ToggleForm({
  isRegistering,
  onToggle,
}: ToggleFormProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(isRegistering ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: isRegistering ? 1 : 0,
      useNativeDriver: true,
      bounciness: 4,
      speed: 14,
    }).start();
  }, [isRegistering, slideAnim]);

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  // Subtract 8px total for p-1 (4px padding on left + 4px on right)
  const pillWidth = Math.max(0, (containerWidth - 8) / 2);

  const translateX = slideAnim.interpolate({
    inputRange:[0, 1],
    outputRange: [0, pillWidth],
  });

  const handleSelect = (targetRegistering: boolean) => {
    if (isRegistering !== targetRegistering) {
      onToggle();
    }
  };

  return (
    <View className="w-full px-5 my-4">
      <View
        onLayout={handleLayout}
        className="flex-row w-full h-11 p-1 rounded-full bg-neutral-300 dark:bg-neutral-800"
      >
        {/* Sliding active indicator */}
        {pillWidth > 0 && (
          <Animated.View
            style={{
              width: pillWidth,
              transform: [{ translateX }],
            }}
            className="absolute top-1 left-1 bottom-1 rounded-full bg-white dark:bg-neutral-900 shadow-sm"
          />
        )}

        {/* Login Option */}
        <Pressable
          onPress={() => handleSelect(false)}
          className="flex-1 items-center justify-center z-10"
        >
          <Text
            className={`text-sm font-semibold ${
              !isRegistering
                ? "text-neutral-900 dark:text-neutral-100"
                : "text-neutral-500 dark:text-neutral-400"
            }`}
          >
            Login
          </Text>
        </Pressable>

        {/* Register Option */}
        <Pressable
          onPress={() => handleSelect(true)}
          className="flex-1 items-center justify-center z-10"
        >
          <Text
            className={`text-sm font-semibold ${
              isRegistering
                ? "text-neutral-900 dark:text-neutral-100"
                : "text-neutral-500 dark:text-neutral-400"
            }`}
          >
            Register
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
