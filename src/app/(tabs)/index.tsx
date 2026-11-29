
import AppHeader from "@/components/AppHeader";
import AppleSpinner from "@/components/AppleSpinner";
import CatsGradientBorder from "@/components/catsGradientBorder";
import FeedCard from "@/components/feedCard";
import { catName, getCats } from "@/utils/catHandlers";
import { feed } from "@/utils/feedHandler";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const BATCH_LIMIT = 5;
const PREFETCH_AHEAD = 3;
const PULL_THRESHOLD = -65;

const Index = () => {
  const [cats, setCats] = useState<string[]>([]);
  const [feedItems, setFeedItems] = useState<any[]>([]);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // --------------------------------------
  // REFS
  // --------------------------------------

  const pageRef = useRef(0);

  const requestGeneration = useRef(0);

  const isAppendingRef = useRef(false);
  const isPullReady = useRef(false);

  const loadingRef = useRef(true);
  const refreshingRef = useRef(false);
  const hasMoreRef = useRef(true);

  // Stores ongoing and completed page requests
  const pageCache = useRef<Map<number, Promise<any[]>>>(
    new Map()
  );

  // Stops fetching pages beyond the last page
  const terminalPageRef = useRef<number | null>(null);

  // --------------------------------------
  // CACHED PAGE FETCHER
  // --------------------------------------

  const getPage = useCallback((targetPage: number) => {
    const generation = requestGeneration.current;

    // Don't request pages beyond the known last page
    if (
      terminalPageRef.current !== null &&
      targetPage > terminalPageRef.current
    ) {
      return Promise.resolve([]);
    }

    const existing = pageCache.current.get(targetPage);

    if (existing) {
      return existing;
    }

    const request = feed(targetPage, BATCH_LIMIT)
      .then((data) => {
        const validData = Array.isArray(data) ? data : [];

        // Ignore terminal-page information from stale requests
        if (generation === requestGeneration.current) {
          if (validData.length < BATCH_LIMIT) {
            terminalPageRef.current = targetPage;
          }
        }

        return validData;
      })
      .catch((error) => {
        // Remove failed requests so they can be retried
        if (generation === requestGeneration.current) {
          pageCache.current.delete(targetPage);
        }

        throw error;
      });

    pageCache.current.set(targetPage, request);

    return request;
  }, []);

  // --------------------------------------
  // BACKGROUND PREFETCH PIPELINE
  // --------------------------------------

  const prefetchAhead = useCallback(() => {
    if (!hasMoreRef.current) return;

    const currentGeneration = requestGeneration.current;

    // Keep the next 3 pages warming in the cache
    for (
      let i = 1;
      i <= PREFETCH_AHEAD;
      i++
    ) {
      const targetPage = pageRef.current + i;

      if (
        terminalPageRef.current !== null &&
        targetPage > terminalPageRef.current
      ) {
        break;
      }

      const existing = pageCache.current.get(targetPage);

      if (!existing) {
        getPage(targetPage).catch(() => {
          // Background errors are retried when needed
        });
      }

      // Stop this prefetch loop if the generation changes
      if (currentGeneration !== requestGeneration.current) {
        return;
      }
    }
  }, [getPage]);

  // --------------------------------------
  // APPEND NEXT PAGE
  // --------------------------------------

  const fetchNextBatch = useCallback(async () => {
    if (
      isAppendingRef.current ||
      loadingRef.current ||
      refreshingRef.current ||
      !hasMoreRef.current
    ) {
      return;
    }

    const targetPage = pageRef.current + 1;
    const currentGeneration = requestGeneration.current;

    if (
      terminalPageRef.current !== null &&
      targetPage > terminalPageRef.current
    ) {
      hasMoreRef.current = false;
      setHasMore(false);
      return;
    }

    isAppendingRef.current = true;
    setLoadingMore(true);

    try {
      const nextData = await getPage(targetPage);

      // Ignore outdated feed results
      if (currentGeneration !== requestGeneration.current) {
        return;
      }

      // Prevent duplicate or out-of-order appending
      if (targetPage !== pageRef.current + 1) {
        return;
      }

      if (nextData.length > 0) {
        setFeedItems((prev) => [...prev, ...nextData]);

        pageRef.current = targetPage;
        setPage(targetPage);
      }

      const moreAvailable = nextData.length >= BATCH_LIMIT;

      hasMoreRef.current = moreAvailable;
      setHasMore(moreAvailable);

      // Keep the pipeline running in the background
      if (moreAvailable) {
        prefetchAhead();
      }
    } catch (error: any) {
      if (currentGeneration === requestGeneration.current) {
        console.warn("Load more failed:", error?.message);
      }
    } finally {
      if (currentGeneration === requestGeneration.current) {
        isAppendingRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [getPage, prefetchAhead]);

  // --------------------------------------
  // INITIAL LOAD / REFRESH
  // --------------------------------------

  const fetchInitialFeed = useCallback(
    async (isRefresh = false) => {
      // Invalidate all previous requests logically
      const currentGeneration = ++requestGeneration.current;

      // Reset pipeline
      pageCache.current.clear();
      pageRef.current = 0;
      terminalPageRef.current = null;

      isAppendingRef.current = false;
      isPullReady.current = false;

      hasMoreRef.current = true;
      loadingRef.current = !isRefresh;
      refreshingRef.current = isRefresh;

      setHasMore(true);
      setLoadingMore(false);
      setPulling(false);
      setErrorMessage(null);

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        // Start pages 1, 2 and 3 concurrently
        const page1Promise = getPage(1);
        getPage(2).catch(() => {});
        getPage(3).catch(() => {});

        // Render page 1 immediately when ready
        const firstPage = await page1Promise;

        if (currentGeneration !== requestGeneration.current) {
          return;
        }

        setFeedItems(firstPage);

        pageRef.current = 1;
        setPage(1);

        const moreAvailable = firstPage.length >= BATCH_LIMIT;

        hasMoreRef.current = moreAvailable;
        setHasMore(moreAvailable);

        loadingRef.current = false;
        refreshingRef.current = false;

        setLoading(false);
        setRefreshing(false);

        // Continue the rolling pipeline
        if (moreAvailable) {
          prefetchAhead();
        }
      } catch (error: any) {
        if (currentGeneration !== requestGeneration.current) {
          return;
        }

        console.warn("Feed fetch failed:", error?.message);

        setErrorMessage(error?.message || "Network Error");
        setFeedItems([]);

        pageRef.current = 0;
        hasMoreRef.current = false;
        terminalPageRef.current = 0;

        setHasMore(false);
        setLoading(false);
        setRefreshing(false);
        setPulling(false);

        loadingRef.current = false;
        refreshingRef.current = false;
      }
    },
    [getPage, prefetchAhead]
  );

  // --------------------------------------
  // FETCH CATS
  // --------------------------------------

  const catchingCats = useCallback(async () => {
    try {
      const catchedCats = await getCats();
      setCats(Array.isArray(catchedCats) ? catchedCats : []);
    } catch (error: any) {
      console.warn("Cats fetch failed:", error?.message);
      setCats([]);
    }
  }, []);

  // --------------------------------------
  // INITIAL EFFECT
  // --------------------------------------

  useEffect(() => {
    catchingCats();
    fetchInitialFeed();

    return () => {
      // Invalidate pending requests on unmount
      requestGeneration.current++;
    };
  }, [catchingCats, fetchInitialFeed]);

  // --------------------------------------
  // FLATLIST LOAD MORE
  // --------------------------------------

  const handleLoadMore = useCallback(() => {
    fetchNextBatch();
  }, [fetchNextBatch]);

  // --------------------------------------
  // PULL TO REFRESH DETECTION
  // --------------------------------------

  const handleScroll = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const offsetY = e.nativeEvent.contentOffset.y;

    if (offsetY < PULL_THRESHOLD && !refreshingRef.current) {
      if (!isPullReady.current) {
        isPullReady.current = true;
        setPulling(true);
      }
    } else if (
      offsetY >= 0 &&
      isPullReady.current &&
      !refreshingRef.current
    ) {
      isPullReady.current = false;
      setPulling(false);
    }
  };

  // --------------------------------------
  // PULL RELEASE
  // --------------------------------------

  const handleScrollEndDrag = () => {
    if (isPullReady.current && !refreshingRef.current) {
      isPullReady.current = false;
      setPulling(false);

      catchingCats();
      fetchInitialFeed(true);
    }
  };

  // --------------------------------------
  // UI
  // --------------------------------------

  return (
    <SafeAreaProvider>
      <SafeAreaView
        edges={["top", "left", "right"]}
        className="flex-1 bg-neutral-300 dark:bg-neutral-800"
      >
        <AppHeader />

        {(pulling || refreshing) && (
          <View className="py-3 items-center justify-center bg-neutral-200 dark:bg-neutral-700 border-b border-neutral-300 dark:border-neutral-600">
            <AppleSpinner />
          </View>
        )}

        {feedItems.length > 0 ? (
          <FlatList
            data={feedItems}
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
            renderItem={({ item }) => <FeedCard item={item} />}
            showsVerticalScrollIndicator={false}
            bounces={true}
            overScrollMode="always"
            onScroll={handleScroll}
            onScrollEndDrag={handleScrollEndDrag}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            scrollEventThrottle={16}
            initialNumToRender={5}
            maxToRenderPerBatch={5}
            windowSize={7}
            removeClippedSubviews={true}
            ListHeaderComponent={
              cats.length > 0 ? (
                <>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="bg-neutral-200 dark:bg-neutral-700 grow-0 py-1.5"
                    contentContainerClassName="items-center px-2"
                  >
                    {cats.map((cat: string, index: number) => (
                      <CatsGradientBorder
                        key={`${cat}-${index}`}
                        catURL={cat}
                        catName={catName()}
                      />
                    ))}
                  </ScrollView>

                  <View className="h-[1px] w-full bg-neutral-300 dark:bg-neutral-600" />
                </>
              ) : undefined
            }
            ListFooterComponent={
              loadingMore ? (
                <View className="py-5 items-center bg-neutral-200 dark:bg-neutral-700">
                  <AppleSpinner />
                </View>
              ) : undefined
            }
          />
        ) : loading ? (
          <View className="flex-1 bg-neutral-200 dark:bg-neutral-700 items-center justify-center">
            <AppleSpinner />
            <Text className="text-center mt-4 text-sm text-neutral-700 dark:text-neutral-300 font-bold">
              Loading Your Feed
            </Text>
          </View>
        ) : (
          <View className="flex-1 bg-neutral-200 dark:bg-neutral-700 items-center justify-center px-6">
            <Text className="text-center text-sm text-neutral-700 dark:text-neutral-300 font-bold mb-4">
              {errorMessage
                ? `Unable to load feed (${errorMessage})`
                : "No posts found"}
            </Text>

            <TouchableOpacity
              onPress={() => {
                catchingCats();
                fetchInitialFeed();
              }}
              className="bg-neutral-800 dark:bg-neutral-200 px-5 py-2.5 rounded-full"
            >
              <Text className="text-white dark:text-neutral-900 font-bold text-sm">
                Try Again
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default Index;
