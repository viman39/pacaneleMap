import { Link } from "react-router-dom";
import Badge from "../common/Badge";
import type { Article } from "./latestNews.types";

export const ArticleLink = ({ article }: { article: Article }) => (
  <div className="group flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-surface-container-lowest transition-all duration-300">
    <div className="w-full">
      <h4 className="font-headline font-bold text-primary group-hover:text-secondary transition-colors">
        <a href={article.link} target="_blank" rel="noopener noreferrer">
          {article.title}
        </a>
      </h4>
    </div>
    <div className="w-full flex flex-col md:flex-row items-start md:items-center md:gap-6 gap-1">
      <p className="text-xs text-on-surface-variant mt-1">
        Data: {article.date}
      </p>
      <p className="text-xs text-on-surface-variant mt-1">
        {article.sourceLink ? (
          <a
            href={article.sourceLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {article.source}
          </a>
        ) : (
          article.source
        )}
      </p>
      {article.locations.length > 0 && (
        <p className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant mt-1">
          Locație:{" "}
          {article.locations.map((loc, index) => (
            <Link to={`/${loc}`} key={loc + index}>
              <Badge className="bg-tertiary-fixed text-on-tertiary-fixed hover:bg-yellow-100 hover:text-black transition-colors duration-200">
                {loc}
              </Badge>
            </Link>
          ))}
        </p>
      )}
    </div>
  </div>
);
