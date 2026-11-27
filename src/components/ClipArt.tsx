import { Image, ImageSourcePropType, View } from "react-native";

interface ClipArtProps {
  source?: ImageSourcePropType;
}

export default function ClipArt({
  source = require("@/assets/clipArt/loginImage.png"),
}: ClipArtProps) {
  return (
    <View className="w-3/5 max-w-[250px] aspect-square bg-neutral-200 rounded-full p-8 m-5 border border-dashed border-neutral-500 items-center justify-center">
      <Image
        source={source}
        className="w-full h-full"
        resizeMode="contain"
      />
    </View>
  );
}