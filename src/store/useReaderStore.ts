import { create } from "zustand";
import { persist } from "zustand/middleware";
import { sampleFeeds } from "../data/sampleFeeds";
import { DEFAULT_CATEGORY, type Feed } from "../types/feed";

type ArticleFilter = "all" | "unread" | "saved";

type ReaderState = {
  feeds: Feed[];
  selectedFeedUrl: string | null;
  selectedCategory: string | null;
  savedArticleLinks: string[];
  readArticleLinks: string[];
  activeFilter: ArticleFilter;
  addFeed: (feed: Feed) => void;
  removeFeed: (url: string) => void;
  selectFeed: (url: string) => void;
  selectCategory: (category: string) => void;
  selectAll: () => void;
  loadSampleFeeds: () => void;
  toggleSavedArticle: (link: string) => void;
  toggleReadArticle: (link: string) => void;
  setActiveFilter: (filter: ArticleFilter) => void;
};

export const useReaderStore = create<ReaderState>()(
  persist(
    (set) => ({
      feeds: sampleFeeds,
      selectedFeedUrl: null,
      selectedCategory: null,
      savedArticleLinks: [],
      readArticleLinks: [],
      activeFilter: "all",

      addFeed: (feed) =>
        set((state) => {
          const alreadyExists = state.feeds.some(
            (existingFeed) => existingFeed.url === feed.url,
          );

          if (alreadyExists) {
            return { selectedFeedUrl: feed.url, selectedCategory: null };
          }

          return {
            feeds: [...state.feeds, feed],
            selectedFeedUrl: feed.url,
            selectedCategory: null,
          };
        }),

      removeFeed: (url) =>
        set((state) => {
          const remainingFeeds = state.feeds.filter(
            (feed) => feed.url !== url,
          );

          const categoryStillExists = remainingFeeds.some(
            (feed) =>
              (feed.category ?? DEFAULT_CATEGORY) === state.selectedCategory,
          );

          return {
            feeds: remainingFeeds,
            selectedFeedUrl:
              state.selectedFeedUrl === url ? null : state.selectedFeedUrl,
            selectedCategory: categoryStillExists
              ? state.selectedCategory
              : null,
          };
        }),

      selectFeed: (url) =>
        set({ selectedFeedUrl: url, selectedCategory: null }),

      selectCategory: (category) =>
        set({ selectedCategory: category, selectedFeedUrl: null }),

      selectAll: () => set({ selectedFeedUrl: null, selectedCategory: null }),

      loadSampleFeeds: () =>
        set((state) => {
          const existingUrls = new Set(state.feeds.map((feed) => feed.url));
          const missingFeeds = sampleFeeds.filter(
            (feed) => !existingUrls.has(feed.url),
          );

          return {
            feeds: [...state.feeds, ...missingFeeds],
            selectedFeedUrl: null,
            selectedCategory: null,
          };
        }),

      toggleSavedArticle: (link) =>
        set((state) => ({
          savedArticleLinks: state.savedArticleLinks.includes(link)
            ? state.savedArticleLinks.filter(
                (savedLink) => savedLink !== link,
              )
            : [...state.savedArticleLinks, link],
        })),

      toggleReadArticle: (link) =>
        set((state) => ({
          readArticleLinks: state.readArticleLinks.includes(link)
            ? state.readArticleLinks.filter(
                (readLink) => readLink !== link,
              )
            : [...state.readArticleLinks, link],
        })),

      setActiveFilter: (filter) => set({ activeFilter: filter }),
    }),
    {
      name: "rss-reader-store-v2",
    },
  ),
);