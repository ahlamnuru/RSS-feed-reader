import { useQueries } from "@tanstack/react-query";
import type { Article, Feed } from "../../types/feed";
import { fetchFeed } from "./feedApi";

function toTime(value: string): number {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export function useArticlesQuery(feeds: Feed[]) {
  const results = useQueries({
    queries: feeds.map((feed) => ({
      queryKey: ["feed", feed.url],
      queryFn: () => fetchFeed(feed.url),
    })),
  });

  const articles: Article[] = results
    .flatMap((result, index) =>
      (result.data?.articles ?? []).map((article) => ({
        ...article,
        feedTitle: feeds[index].title,
        category: feeds[index].category,
      })),
    )
    .sort((a, b) => toTime(b.pubDate) - toTime(a.pubDate));

  return {
    articles,
    isLoading: results.some((result) => result.isLoading),
    isFetching: results.some((result) => result.isFetching),
    failedCount: results.filter((result) => result.isError).length,
    refetch: () => {
      results.forEach((result) => result.refetch());
    },
  };
}