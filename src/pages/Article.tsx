import type { EntityId, NewsArticle } from "../types/sports.ts";
import { useMemo, useState } from "react";

import { Link } from "../app/router.tsx";
import { Image } from "../components/ui/Image.tsx";
import { State } from "../components/ui/State.tsx";
import { useResource } from "../hooks/useResource.ts";
import { safeURL } from "../utils/urls.ts";
import "./Article.css";

interface Video {
  id?: EntityId;
  url: string;
  thumbnail?: string;
  title?: string;
  description?: string;
}

interface StorySegment {
  text: string;
  link?: string;
  target?:
    | { kind: "article"; id: EntityId }
    | { kind: "game"; league: string; gameId: EntityId };
}

interface StoryArticle extends Omit<NewsArticle, "id"> {
  story?: string;
  storyParagraphs?: { segments?: StorySegment[] }[];
  images?: { url: string; alt?: string }[];
  videos?: Video[];
  caption?: string;
}

function ArticleVideo({ video }: { video: Video }) {
  const [failed, setFailed] = useState(false);
  const url = safeURL(video.url);
  if (!url) return null;
  const title = video.title || "Article video";
  return (
    <figure className="article-video">
      {!failed && (
        <video
          key={url}
          src={url}
          poster={safeURL(video.thumbnail) || undefined}
          controls
          playsInline
          preload="none"
          aria-label={title}
          onError={() => setFailed(true)}
        >
          <a href={url}>Watch video: {title}</a>
        </video>
      )}
      <figcaption>
        {video.title && <h2>{video.title}</h2>}
        {video.description && <p>{video.description}</p>}
        {failed && <p>Video unavailable. Try the link below.</p>}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Watch video in a new tab"
        >
          Watch video
        </a>
      </figcaption>
    </figure>
  );
}

function storyParagraphs(
  article: StoryArticle,
): { segments?: StorySegment[] }[] {
  if (article.storyParagraphs?.some((p) => p.segments?.length))
    return article.storyParagraphs;
  const parsed = new DOMParser().parseFromString(
    article.story || "",
    "text/html",
  );
  parsed
    .querySelectorAll("script,style,iframe,object,embed")
    .forEach((n) => n.remove());
  let texts = [...parsed.querySelectorAll("p")]
    .map((p) => p.textContent?.trim() || "")
    .filter(Boolean);
  if (!texts.length)
    texts = (parsed.body.textContent || "")
      .split(/\n\s*\n/)
      .map((t) => t.trim())
      .filter(Boolean);
  return texts.map((text) => ({ segments: [{ text }] }));
}
export function Story({ article }: { article: StoryArticle }) {
  const paragraphs = useMemo(() => storyParagraphs(article), [article]),
    date = new Date(article.published || ""),
    hero = article.images?.[0],
    videos = (Array.isArray(article.videos) ? article.videos : []).filter(
      (video) => video && safeURL(video.url),
    );
  return (
    <>
      <header className="article-header">
        <p className="eyebrow">{article.source || "Sports news"}</p>
        <h1>{article.headline || "Sports news"}</h1>
        {article.description && (
          <p className="article-description">{article.description}</p>
        )}
        <p className="article-meta">
          {[
            article.byline,
            Number.isNaN(date.valueOf())
              ? null
              : date.toLocaleDateString(undefined, {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>
      {videos.map((video, index) => (
        <ArticleVideo key={`${video.id || video.url}-${index}`} video={video} />
      ))}
      {!videos.length && hero && (
        <Image src={hero.url} alt={hero.alt || ""} className="article-image" />
      )}
      {article.caption && <p className="article-meta">{article.caption}</p>}
      <div className="article-copy">
        {paragraphs.length ? (
          paragraphs.map((p, i) => (
            <p key={i}>
              {p.segments?.map((segment, j) => {
                const url = safeURL(segment.link);
                if (segment.target?.kind === "article")
                  return (
                    <Link
                      key={j}
                      to={`/article/?id=${encodeURIComponent(segment.target.id)}`}
                    >
                      {segment.text}
                    </Link>
                  );
                if (
                  segment.target?.kind === "game" &&
                  ["nba", "nfl", "mlb", "nhl"].includes(segment.target.league)
                )
                  return (
                    <Link
                      key={j}
                      to={`/game/?league=${segment.target.league}&id=${encodeURIComponent(segment.target.gameId)}`}
                    >
                      {segment.text}
                    </Link>
                  );
                return url ? (
                  <a key={j} href={url} rel="noopener noreferrer">
                    {segment.text}
                  </a>
                ) : (
                  segment.text
                );
              })}
            </p>
          ))
        ) : videos.length ? null : (
          <p>Article text unavailable.</p>
        )}
      </div>
    </>
  );
}
function ArticleData({ id }: { id: string }) {
  const [version, setVersion] = useState(0),
    state = useResource<{ article?: StoryArticle }>(
      `/api/news/article/${id}`,
      version,
    );
  return (
    <>
      <State
        {...state}
        error={
          state.error ||
          (!state.loading && !state.data?.article ? "Article not found." : null)
        }
        onRetry={() => setVersion((v) => v + 1)}
      />
      {!state.loading && !state.error && state.data?.article && (
        <Story article={state.data.article} />
      )}
    </>
  );
}
export default function Article({ search }: { search: string }) {
  const id = new URLSearchParams(search).get("id");
  return (
    <div className="detail-page">
      {!id || !/^\d+$/.test(id) ? (
        <>
          <h1>Article</h1>
          <State error="Select an article from Home." />
          <Link to="/home/">Back to Home</Link>
        </>
      ) : (
        <ArticleData id={id} key={id} />
      )}
    </div>
  );
}
