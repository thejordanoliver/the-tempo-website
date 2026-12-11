import type { NewsResponse } from "../../types/sports.ts";
import { Link } from "../../app/router.tsx";
import { readableDate } from "../../utils/dates.ts";
import { Image } from "../ui/Image.tsx";
import Empty from "./EmptyLeagueState.tsx";
export function LeagueNews({ data }: { data: NewsResponse | null }) {
  const articles = Array.isArray(data?.articles) ? data.articles : [];
  if (!articles.length) return <Empty>No stories yet.</Empty>;
  return (
    <div className="home-articles">
      {articles.map((article, index) => (
        <article
          className="news-card"
          key={article.keyId || article.id || index}
        >
          <Image src={article.image} loading="lazy" />
          <div className="news-card-body">
            <p className="small">{readableDate(article.published)}</p>
            <h3>
              <Link to={`/article/?id=${encodeURIComponent(article.id)}`}>
                {article.headline || "Read story"}
              </Link>
            </h3>
            <p>{article.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
