import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageLayout from "@/components/PageLayout";
import CinematicPage from "@/components/cinematic/CinematicPage";
import NewsImage from "@/components/NewsImage";
import FormattedContent from "@/components/FormattedContent";
import TrackNewsView from "@/components/TrackNewsView";
import { getSiteConfig, formatDate } from "@/lib/site-config";
import { getViews, getViewCount } from "@/lib/views";
import { getAbsoluteUrl, getSiteUrl } from "@/lib/site-url";

function getNewsDescription(excerpt: string, content: string): string {
  const source = excerpt.trim() || content.trim();
  return source
    .replace(/\*\*/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .slice(0, 200)
    .trim();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const config = await getSiteConfig();
  const news = config.news.find((item) => item.id === id);

  if (!news) {
    return { title: "Notícia não encontrada" };
  }

  const description = getNewsDescription(news.excerpt, news.content);
  const imageUrl = getAbsoluteUrl(news.image);
  const pageUrl = `${getSiteUrl()}/noticias/${news.id}`;

  return {
    title: news.title,
    description,
    openGraph: {
      type: "article",
      url: pageUrl,
      title: news.title,
      description,
      siteName: config.site.title,
      publishedTime: news.date,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: news.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: news.title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function NoticiaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [config, views] = await Promise.all([getSiteConfig(), getViews()]);
  const news = config.news.find((n) => n.id === id);

  if (!news) notFound();

  const others = config.news.filter((n) => n.id !== news.id).slice(0, 3);

  return (
    <PageLayout config={config}>
      <CinematicPage slug="noticia">
        <header className="mc-article-head" data-sc-act="flow">
          <div className="mc-wrap mc-article-head__inner" data-sc-stagger="60">
            <Link href="/noticias" className="mc-back" data-sc-in>
              Todas as notícias
            </Link>
            <p className="mc-meta mc-meta--light" data-sc-in>
              {news.category?.trim() && <span className="mc-meta__cat">{news.category}</span>}
              <time dateTime={news.date}>{formatDate(news.date)}</time>
              <TrackNewsView id={news.id} initialCount={getViewCount(views, "news", news.id)} />
            </p>
            <h1 className="mc-article-head__title" data-sc-in>
              {news.title}
            </h1>
          </div>
        </header>

        <article className="mc-paper mc-article">
          <div className="mc-wrap">
            <figure className="mc-article__media" data-sc-reveal="up" data-sc-reveal-at="0 0.2">
              <div className="mc-article__media-in" data-sc-parallax="-0.6">
                <NewsImage item={news} alt={news.title} />
              </div>
            </figure>
            <div className="mc-article__body">
              <FormattedContent content={news.content} className="mc-prose" />
            </div>
          </div>
        </article>

        {others.length > 0 && (
          <section className="mc-paper mc-article-more" aria-labelledby="mais-noticias">
            <div className="mc-wrap">
              <h2 id="mais-noticias" className="mc-h3">
                Mais notícias
              </h2>
              <div className="mc-news-grid" data-sc-stagger="50">
                {others.map((item) => (
                  <article key={item.id} className="mc-news-card" data-sc-in>
                    <Link href={`/noticias/${item.id}`} className="mc-news-card__media" aria-label={item.title}>
                      <NewsImage item={item} alt={item.title} />
                    </Link>
                    <p className="mc-meta">
                      <time dateTime={item.date}>{formatDate(item.date)}</time>
                    </p>
                    <h3 className="mc-news-card__title">
                      <Link href={`/noticias/${item.id}`}>{item.title}</Link>
                    </h3>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </CinematicPage>
    </PageLayout>
  );
}
