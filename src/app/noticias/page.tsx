import Link from "next/link";
import PageLayout from "@/components/PageLayout";
import NewsImage from "@/components/NewsImage";
import CinematicPage from "@/components/cinematic/CinematicPage";
import PageHero from "@/components/cinematic/PageHero";
import { getSiteConfig, formatDate } from "@/lib/site-config";
import { getViews, getViewCount } from "@/lib/views";
import type { NewsItem } from "@/lib/types";

function Meta({ item, count }: { item: NewsItem; count: number }) {
  return (
    <p className="mc-meta">
      {item.category?.trim() && <span className="mc-meta__cat">{item.category}</span>}
      <time dateTime={item.date}>{formatDate(item.date)}</time>
      {count > 0 && <span>{count.toLocaleString("pt-BR")} leituras</span>}
    </p>
  );
}

export default async function NoticiasPage() {
  const [config, views] = await Promise.all([getSiteConfig(), getViews()]);
  const news = config.news;
  const [featured, ...rest] = news;

  return (
    <PageLayout config={config}>
      <CinematicPage slug="noticias">
        <PageHero
          id="noticias-title"
          kicker="Acompanhe"
          title="Notícias e atuação"
          lede="Ações, posicionamentos e registros públicos, do mais recente ao mais antigo."
          object={
            <span className="mc-object-num">
              <span className="mc-object-num__n mc-nums">{news.length}</span>
              <span className="mc-object-num__l">publicações</span>
            </span>
          }
        />

        <section className="mc-paper mc-news-page" aria-label="Lista de notícias">
          <div className="mc-wrap">
            {featured && (
              <article className="mc-feature">
                <Link
                  href={`/noticias/${featured.id}`}
                  className="mc-feature__media"
                  data-sc-reveal="up"
                  data-sc-reveal-at="0 0.25"
                  aria-label={featured.title}
                >
                  <NewsImage item={featured} alt={featured.title} />
                </Link>
                <div className="mc-feature__body" data-sc-in>
                  <Meta item={featured} count={getViewCount(views, "news", featured.id)} />
                  <h2 className="mc-feature__title">
                    <Link href={`/noticias/${featured.id}`}>{featured.title}</Link>
                  </h2>
                  <p className="mc-feature__excerpt">{featured.excerpt}</p>
                  <Link href={`/noticias/${featured.id}`} className="mc-link mc-link--dark">
                    Ler notícia
                  </Link>
                </div>
              </article>
            )}

            {rest.length > 0 && (
              <div className="mc-news-grid" data-sc-stagger="50">
                {rest.map((item) => (
                  <article key={item.id} className="mc-news-card" data-sc-in>
                    <Link href={`/noticias/${item.id}`} className="mc-news-card__media" aria-label={item.title}>
                      <NewsImage item={item} alt={item.title} />
                    </Link>
                    <Meta item={item} count={getViewCount(views, "news", item.id)} />
                    <h3 className="mc-news-card__title">
                      <Link href={`/noticias/${item.id}`}>{item.title}</Link>
                    </h3>
                    <p className="mc-news-card__excerpt">{item.excerpt}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </CinematicPage>
    </PageLayout>
  );
}
