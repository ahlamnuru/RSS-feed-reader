export const DEFAULT_CATEGORY = "My feeds";

export type Article = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  feedUrl: string;
  feedTitle?: string;
  category?: string;
};

export type Feed = {
  title: string;
  url: string;
  description: string;
  category?: string;
};

export type FeedResult = {
  feed: Feed;
  articles: Article[];
};