import { useReaderStore } from "../../store/useReaderStore";
import { DEFAULT_CATEGORY, type Feed } from "../../types/feed";

function FeedList() {
  const feeds = useReaderStore((state) => state.feeds);
  const selectedFeedUrl = useReaderStore(
    (state) => state.selectedFeedUrl,
  );
  const selectedCategory = useReaderStore(
    (state) => state.selectedCategory,
  );
  const selectFeed = useReaderStore((state) => state.selectFeed);
  const selectCategory = useReaderStore((state) => state.selectCategory);
  const selectAll = useReaderStore((state) => state.selectAll);
  const removeFeed = useReaderStore((state) => state.removeFeed);
  const loadSampleFeeds = useReaderStore(
    (state) => state.loadSampleFeeds,
  );

  const groups = feeds.reduce<Record<string, Feed[]>>((result, feed) => {
    const category = feed.category ?? DEFAULT_CATEGORY;
    (result[category] ??= []).push(feed);
    return result;
  }, {});

  const isAllSelected = !selectedFeedUrl && !selectedCategory;

  return (
    <section
      aria-label="Your feeds"
      className="max-h-[60vh] overflow-y-auto rounded-xl border border-border bg-panel p-4 lg:max-h-[calc(100vh-14rem)]"
    >
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-faint">
        Your feeds
      </h2>

      {feeds.length === 0 ? (
        <div>
          <p className="text-sm leading-6 text-muted">
            Your feeds will appear here after you add one.
          </p>
          <button
            type="button"
            onClick={loadSampleFeeds}
            className="mt-3 min-h-11 w-full rounded-lg border border-border px-3 text-sm font-medium text-ink hover:bg-panel-hover"
          >
            Load sample feeds
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={selectAll}
            aria-current={isAllSelected ? "true" : undefined}
            className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-sm font-medium ${
              isAllSelected
                ? "bg-accent-soft text-accent"
                : "text-muted hover:bg-panel-hover"
            }`}
          >
            <span>All feeds</span>
            <span className="text-xs">{feeds.length}</span>
          </button>

          {Object.entries(groups).map(([category, categoryFeeds]) => {
            const isCategorySelected =
              selectedCategory === category && !selectedFeedUrl;

            return (
              <div key={category} className="mt-4">
                <button
                  type="button"
                  onClick={() => selectCategory(category)}
                  aria-current={isCategorySelected ? "true" : undefined}
                  className={`flex min-h-9 w-full items-center justify-between rounded-md px-3 text-xs font-semibold uppercase tracking-wide ${
                    isCategorySelected
                      ? "bg-accent-soft text-accent"
                      : "text-faint hover:bg-panel-hover"
                  }`}
                >
                  <span>{category}</span>
                  <span>{categoryFeeds.length}</span>
                </button>

                <ul className="mt-1 space-y-1">
                  {categoryFeeds.map((feed) => {
                    const isSelected = feed.url === selectedFeedUrl;

                    return (
                      <li key={feed.url}>
                        <div
                          className={`flex min-h-11 items-center rounded-lg ${
                            isSelected
                              ? "bg-accent-soft text-accent"
                              : "text-muted hover:bg-panel-hover"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => selectFeed(feed.url)}
                            aria-current={isSelected ? "true" : undefined}
                            className="min-w-0 flex-1 px-3 py-2 text-left text-sm font-medium"
                          >
                            <span className="block truncate">
                              {feed.title || "Untitled feed"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => removeFeed(feed.url)}
                            aria-label={`Remove ${feed.title || "untitled feed"}`}
                            className="mr-1 grid size-9 shrink-0 place-items-center rounded-md text-lg text-faint hover:bg-panel-hover hover:text-danger"
                          >
                            <span aria-hidden="true">×</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </>
      )}
    </section>
  );
}

export default FeedList;