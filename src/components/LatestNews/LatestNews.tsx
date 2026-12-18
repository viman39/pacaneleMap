import { useState } from "react";
import { ArticleLink } from "./ArticleLink";
import type { Article } from "./latestNews.types";

type LatestNewsProps = {
  articles: Article[];
  countySlug?: string;
};

// Keep unmounted until the backend provides articles with county slugs.
export const LatestNews = ({ articles, countySlug }: LatestNewsProps) => {
  const news = countySlug
    ? articles.filter((article) => article.locations.includes(countySlug))
    : articles;

  return <NewsPages key={countySlug} news={news} />;
};

const NewsPages = ({ news }: { news: Article[] }) => {
  const [requestedPage, setPage] = useState(1);
  const itemsPerPage = 10;
  const totalItems = news.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const page = Math.min(requestedPage, totalPages);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedArticles = news.slice(startIndex, startIndex + itemsPerPage);

  return (
    <section className="px-6 md:px-12 py-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h3 className="font-headline text-2xl font-extrabold text-primary">
            Ultimele noutăți despre jocurile de noroc din România
          </h3>
        </div>
      </div>

      {totalItems === 0 ? (
        <div className="text-sm text-on-surface-variant">
          Nu s-au găsit articole.
        </div>
      ) : (
        <>
          <div className="space-y-1">
            {paginatedArticles.map((article) => (
              <ArticleLink key={article.link} article={article} />
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-on-surface-variant">
              {startIndex + 1} -{" "}
              {Math.min(startIndex + paginatedArticles.length, totalItems)} din{" "}
              {totalItems}
            </div>
            <div className="flex items-center gap-2">
              <button
                className="px-3 py-1 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface-variant disabled:opacity-50"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                {"<<"}
              </button>

              <span className="text-sm text-on-surface-variant">
                Pagina {page} / {totalPages}
              </span>

              <button
                className="px-3 py-1 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface-variant disabled:opacity-50"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                {">>"}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
