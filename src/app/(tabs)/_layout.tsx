import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import {
  Tabs,
  TabList,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from "expo-router/ui";
import * as SplashScreen from "expo-splash-screen";
import { cssInterop } from "nativewind";
import { Ref, useEffect } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync();

cssInterop(Ionicons, {
  className: {
    target: "style",
    nativeStyleToProp: { color: true },
  },
});

export default function Layout() {
  const insets = useSafeAreaInsets();
  const [loaded, error] = useFonts({
    "InstrumentSerif-Regular": require("../../../assets/fonts/InstrumentSerif-Regular.ttf"),
    "InstrumentSerif-Italic": require("../../../assets/fonts/InstrumentSerif-Italic.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <Tabs>
      <TabSlot />

      <TabList asChild>
        <View
          className="w-full flex-row items-center justify-evenly pt-3 px-8 bg-neutral-300 dark:bg-neutral-800 border-t border-neutral-400 dark:border-neutral-600"
          style={{ paddingBottom: 24 }}
        >
          <TabTrigger name="index" href="/(tabs)" asChild>
            <TabButton activeIcon="home" inactiveIcon="home-outline" />
          </TabTrigger>

          <TabTrigger name="search" href="/(tabs)/search" asChild>
            <TabButton activeIcon="search" inactiveIcon="search-outline" />
          </TabTrigger>

          <TabTrigger name="create" href="/(tabs)/create" asChild>
            <TabButton
              activeIcon="add-circle"
              inactiveIcon="add-circle-outline"
            />
          </TabTrigger>

          <TabTrigger name="reels" href="/(tabs)/reels" asChild>
            <TabButton
              activeIcon="play-circle"
              inactiveIcon="play-circle-outline"
            />
          </TabTrigger>
          
          <TabTrigger name="setting" href="/(tabs)/setting" asChild>
            <TabButton
              activeIcon="settings"
              inactiveIcon="settings-outline"
            />
          </TabTrigger>

        </View>
      </TabList>
    </Tabs>
  );
}

type IconName = keyof typeof Ionicons.glyphMap;

interface TabButtonProps extends Omit<TabTriggerSlotProps, "ref"> {
  ref?: Ref<View>;
  activeIcon: IconName;
  inactiveIcon: IconName;
}

const TabButton = ({
  ref,
  isFocused,
  activeIcon,
  inactiveIcon,
  ...props
}: TabButtonProps) => {
  return (
    <Pressable
      hitSlop={{ top: 15, bottom: 15, left: 20, right: 20 }}
      {...props}
      style={({ pressed }) => ({
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 10,
        opacity: pressed ? 0.6 : 1,
        borderWidth: 1,
        borderColor: "red",
        backgroundColor: "rgba(255, 0, 0, 0.12)",
      })}
    >
      <Ionicons
        name={isFocused ? activeIcon : inactiveIcon}
        size={26}
        className="text-neutral-800 dark:text-neutral-300"
      />
    </Pressable>
  );
};
 