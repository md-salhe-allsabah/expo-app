import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { cssInterop } from "nativewind";
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Animated,
  Dimensions,
  Pressable,
} from "react-native";

cssInterop(MaterialCommunityIcons, {
  className: {
    target: 'style',
    nativeStyleToProp: { color: true },
  },
});

export interface FeedItem {
  id?: string;
  userName: string;
  userImage: string;
  city: string;
  country: string;
  setup: string;
  punchline: string;
  imageUrl: string[];
}

interface FeedCardProps {
  item: FeedItem;
}

const FeedCard: React.FC<FeedCardProps> = ({ item }) => {
  const [activeImage, setActiveImage] = useState(0);
  const [liked, setLiked] = useState(false);

  return (
    <View className=" flex-col border-b bg-neutral-200 dark:bg-neutral-700 border-neutral-300 dark:border-neutral-600">
      {/* User Header */}
      <View className="flex-row items-center gap-2 pt-4 pb-2 px-4 justify-between">
        <View className="flex-row gap-2 items-center justify-center">
          <Image
            source={{ uri: item.userImage }}
            className="w-12 h-12 rounded-full"
          />
          <View>
            <Text className="font-bold tracking-wider text-neutral-700 dark:text-neutral-300">
              {item.userName}
            </Text>
            <Text className="text-xs text-neutral-700 dark:text-neutral-300">
              {item.city}, {item.country}
            </Text>
          </View>
        </View>
        <View>
          <MaterialCommunityIcons
            name="dots-vertical"
            size={24}
            className="text-neutral-700 dark:text-neutral-300"
          />
        </View>
      </View>
      {/* Horizontal Post Images */}

      <View className="w-full">
        <Animated.ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={Dimensions.get("window").width}
          snapToAlignment="start"
          disableIntervalMomentum
          pagingEnabled
          bounces={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(
              event.nativeEvent.contentOffset.x /
                Dimensions.get("window").width,
            );
            setActiveImage(index);
          }}
        >
          {item.imageUrl.map((url: string, index: number) => (
            <Image
              key={index}
              source={{ uri: url }}
              style={{
                width: Dimensions.get("window").width,
                aspectRatio: 4 / 5,
              }}
              resizeMode="cover"
            />
          ))}
        </Animated.ScrollView>

        {/* Dots */}
        <View className="absolute bottom-3 left-0 right-0 flex-row justify-center items-center gap-2">
          {item.imageUrl.map((_: string, index: number) => (
            <View
              key={index}
              className={`rounded-full ${
                activeImage === index
                  ? "w-2 h-2 bg-sky-400"
                  : "w-2 h-2 bg-neutral-200"
              }`}
            />
          ))}
        </View>
      </View>

      {/* Joke Content */}
      <View className="rounded pt-2 pb-4 px-4 flex-row justify-between items-center">
        <View>
          <Text className="font-semibold mt-2 dark:text-neutral-300">
            {item.setup}
          </Text>
          <Text className="mt-1 text-neutral-600 dark:text-neutral-400">
            {item.punchline}
          </Text>
        </View>

        <View>
          <Pressable
            onPress={() => {
              setLiked(!liked);
            }}
            className="active:scale-125"
          >
            <Ionicons
              name={liked ? "heart" : "heart-outline"}
              size={24}
              color="crimson"
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default FeedCard;
