import { catName, getCats } from "@/utils/catHandlers";
import React, { useEffect, useState } from "react";
import {
  Pressable,
  Text,
  View,
  Image,
  ScrollView,
  FlatList,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import CatsGradientBorder from "@/components/catsGradientBorder";
import { feed, getSingleFeed } from "@/utils/feedHandler";
import { limit } from "firebase/firestore";
import FeedCard, { FeedItem } from "@/components/feedCard";
import AppleSpinner from "@/components/AppleSpinner";

const FEED_LIMIT = 10;

const Index = () => {
  const [cats, setCats] = useState([]);

  const [feedItems, setFeedItems] = useState<any[]>([]);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const fetchInitialFeed = async () => {
      setLoading(true);
      const initialData = await feed(page, FEED_LIMIT);
      setFeedItems(initialData);
      setLoading(false);
      // console.log(feedItems);
    };

    const catchingCats = async () => {
      const catchedCats = await getCats();
      setCats(catchedCats);
      // console.log(catchedCats);
    };
    catchingCats();
    fetchInitialFeed();
  }, []);

  const loadMoreData = async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);

    try {
      const nextPage = page + 1;
      const load = await feed(nextPage, FEED_LIMIT);

      setFeedItems((prev) => [...prev, ...load]);
      setPage(nextPage);

      if (load.length < FEED_LIMIT) {
        setHasMore(false);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView
        edges={["top", "left", "right"]}
        className="flex-1 bg-neutral-300 dark:bg-neutral-800"
      >
        <View className="flex items-center justify-center bg-neutral-300 dark:bg-neutral-800 border-b border-neutral-400 dark:border-neutral-600 pt-1 pb-2">
          <Text className="text-neutral-700 font-instrument tracking-wider dark:text-neutral-300 font-bold text-2xl">
            Allsabah's App
          </Text>
        </View>

        {feedItems.length > 0 ? (
          <FlatList
            data={feedItems}
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
            renderItem={({ item }) => <FeedCard item={item} />}
            showsVerticalScrollIndicator={false}
            onEndReached={loadMoreData}
            onEndReachedThreshold={0.5}
            ListHeaderComponent={
              <>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="bg-neutral-200 dark:bg-neutral-700 grow-0 py-1.5"
                  contentContainerClassName="items-center px-2"
                >
                  {cats.map((cat: string) => (
                    <CatsGradientBorder
                      key={cat}
                      catURL={cat}
                      catName={catName()}
                    />
                  ))}
                </ScrollView>

                <View className="h-[1px] w-full bg-neutral-300 dark:bg-neutral-600" />
              </>
            }
            ListFooterComponent={
              <View className="py-5 items-center bg-neutral-200 dark:bg-neutral-700">
                  <AppleSpinner />
                </View>
              
            }
          />
        ) : (
          <View className="flex-1 bg-neutral-200 dark:bg-neutral-700 items-center justify-center">
            <AppleSpinner />
            <Text className="text-center mt-4 text-sm text-neutral-700 dark:text-neutral-300 font-bold ">Loading Your Feed</Text>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default Index;
