import { LinearGradient } from "expo-linear-gradient";
import { Image, View, Text } from "react-native";

type CatsGradientBorderProps = {
  catURL: string;
  catName: string
};

const CatsGradientBorder = ({ catURL, catName }: CatsGradientBorderProps) => {
  return (
    <>
      <View className="flex-col items-center justify-between">
        <LinearGradient
        colors={["#F58529", "#DD2A7B", "#8134AF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 9999,
          padding: 2,
          marginHorizontal: 4,
        }}
      >
        <View className="rounded-full overflow-hidden bg-neutral-200 dark:bg-neutral-700 p-[2px]">
          <Image
            source={{ uri: catURL }}
            style={{ width: 50, height: 50, borderRadius: 25 }}
          />
        </View>
      </LinearGradient>
      <Text className="text-sm text-neutral-700 tracking-tight dark:text-neutral-300"> {catName}</Text>
      </View>
    </>
  );
};

export default CatsGradientBorder;
