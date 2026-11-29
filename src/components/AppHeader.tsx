import { StyleSheet, View , Text} from 'react-native';

const AppHeader = () => {
    return (
        <View className="flex items-center justify-center bg-neutral-300 dark:bg-neutral-800 border-b border-neutral-400 dark:border-neutral-600 pt-1 pb-2">
          <Text className="text-neutral-700 font-instrument tracking-wider dark:text-neutral-300 font-bold text-2xl">
            Allsabah's App
          </Text>
        </View>
    );
}

export default AppHeader;
