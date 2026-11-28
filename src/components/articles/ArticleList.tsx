import { useState } from "react";
import { useArticlesQuery } from "../../features/feeds/useArticlesQuery";
import { useReaderStore } from "../../store/useReaderStore";
import { DEFAULT_CATEGORY } from "../../types/feed";
import ArticleCard from "./ArticleCard";
import ArticleFilters from "./ArticleFilters";

function ArticleList() {
  const [searchTerm, setSearchTerm] = useState("");

  const feeds = useReaderStore((state) => state.feeds);
  const selectedFeedUrl = useReaderStore(
    (state) => state.selectedFeedUrl,
  );
  const selectedCategory = useReaderStore(
    (state) => state.selectedCategory,
  );
  const activeFilter = useReaderStore((state) => state.activeFilter);
  const savedArticleLinks = useReaderStore(
    (state) => state.savedArticleLinks,
  );
  const readArticleLinks = useReaderStore(
    (state) => state.readArticleLinks,
  );
  const loadSampleFeeds = useReaderStore(
    (state) => state.loadSampleFeeds,
  );

  const feedsInScope = selectedFeedUrl
    ? feeds.filter((feed) => feed.url === selectedFeedUrl)
    : selectedCategory
      ? feeds.filter(
          (feed) =>
            (feed.category ?? DEFAULT_CATEGORY) === selectedCategory,
        )
      : feeds;

  const { articles, isLoading, isFetching, failedCount, refetch } =
    useArticlesQuery(feedsInScope);

  const scopeTitle = selectedFeedUrl
    ? (feedsInScope[0]?.title ?? "Feed")
    : (selectedCategory ?? "All items");

  if (feedsInScope.length === 0) {
    const hasNoFeeds = feeds.length === 0;

    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-border bg-page p-6"
      >
        <h2 className="text-lg font-semibold text-ink">
          {hasNoFeeds ? "No feeds yet" : "Nothing selected"}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {hasNoFeeds
            ? "Add a feed by its URL, or load the sample feeds to try the reader."
            : "Pick a feed or a category from the sidebar."}
        </p>
        {hasNoFeeds && (
          <button
            type="button"
            onClick={loadSampleFeeds}
            className="mt-4 min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Load sample feeds
          </button>
        )}
      </section>
    );
  }

  if (articles.length === 0 && isLoading) {
    return (
      <section aria-live="polite" className="space-y-3 p-4 sm:px-6">
        <p className="text-sm text-muted">Loading articles…</p>
        <div className="h-28 animate-pulse rounded-xl bg-panel" />
        <div className="h-28 animate-pulse rounded-xl bg-panel" />
      </section>
    );
  }

  if (articles.length === 0 && !isFetching && failedCount > 0) {
    return (
      <section
        role="alert"
        className="rounded-xl border border-border bg-page p-6"
      >
        <h2 className="font-semibold text-ink">
          We couldn’t load {failedCount === 1 ? "this feed" : "these feeds"}
        </h2>
        <p className="mt-2 text-sm text-muted">
          Check the feed address or try again in a moment.
        </p>
        <button
          type="button"
          onClick={refetch}
          className="mt-4 min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          Try again
        </button>
      </section>
    );
  }

  const normalizedSearch = searchTerm.toLowerCase().trim();

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      normalizedSearch === "" ||
      article.title.toLowerCase().includes(normalizedSearch) ||
      article.description.toLowerCase().includes(normalizedSearch);

    const isRead = readArticleLinks.includes(article.link);
    const isSaved = savedArticleLinks.includes(article.link);

    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "unread" && !isRead) ||
      (activeFilter === "saved" && isSaved);

    return matchesSearch && matchesFilter;
  });

  const statusText = isFetching
    ? "loading feeds…"
    : failedCount > 0
      ? `${failedCount} ${failedCount === 1 ? "feed" : "feeds"} couldn’t be loaded`
      : "";

  return (
    <section aria-labelledby="article-list-heading">
      <div className="flex flex-col gap-4 border-b border-border bg-page p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2
            id="article-list-heading"
            className="text-xl font-semibold text-ink"
          >
            {scopeTitle}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {filteredArticles.length}{" "}
            {filteredArticles.length === 1 ? "article" : "articles"}
            {statusText && ` · ${statusText}`}
          </p>
        </div>

        <button
          type="button"
          onClick={refetch}
          disabled={isFetching}
          className="min-h-11 rounded-lg border border-border px-4 text-sm font-medium text-ink hover:bg-panel disabled:opacity-60"
        >
          {isFetching ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="space-y-3 border-b border-border bg-page p-4 sm:px-6">
        <label htmlFor="article-search" className="sr-only">
          Search articles
        </label>
        <input
          id="article-search"
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by title or text"
          className="min-h-11 w-full rounded-lg border border-border bg-page px-3 text-sm text-ink placeholder:text-faint sm:max-w-md"
        />
        <ArticleFilters />
      </div>

      <div aria-live="polite" aria-busy={isFetching}>
        {filteredArticles.length === 0 ? (
          <div className="p-6 text-sm text-muted">
            {searchTerm
              ? "No articles match that search. Try another word."
              : "No articles match this filter."}
          </div>
        ) : (
          filteredArticles.map((article) => (
            <ArticleCard
              key={`${article.feedUrl}-${article.link || article.title}`}
              article={article}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default ArticleList;