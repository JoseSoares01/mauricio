import Link from "next/link";
import NewsImage from "@/components/NewsImage";
import VideoCard from "@/components/VideoCard";
import SocialIcons from "@/components/SocialIcons";
import ScrollCraftRuntime from "@/components/home/ScrollCraftRuntime";
import PiauiRouteAct from "@/components/home/PiauiRouteAct";
import CountUp from "@/components/home/CountUp";
import { formatDate } from "@/lib/site-config";
import { getHomeBannerSlides } from "@/lib/home-banners";
import { getImageObjectPosition } from "@/lib/image-focus";
import type { PiauiRoute } from "@/lib/piaui-route";
import type { SiteConfig } from "@/lib/types";

const ROOT_ID = "mc-home";
const JOIN_LABEL = "Entrar no grupo";
const JOIN_HREF = "/grupo";
const TRAJECTORY_TAGS = ["Carreira", "Docência", "Ciência e Tecnologia"];

function plainSummary(text: string, max = 140) {
  const clean = text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\((?:PROJETO|PROPOSTA|DECRETO)[^)]*\)/gi, "")
    .replace(/\s*[-–—]\s*$/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  const first = clean.split(/(?<=[.!?])\s/)[0] || clean;
  return first.length <= max ? first : `${first.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

function displayName(config: SiteConfig) {
  return config.site.title?.trim() || "Dr. Maurício Soares";
}

interface HomeCinematicProps {
  config: SiteConfig;
  route: PiauiRoute;
  propostaImages: Record<string, string | null>;
  newsViews: Record<string, number>;
  videoViews: Record<string, number>;
}

export default function HomeCinematic({
  config,
  route,
  propostaImages,
  newsViews,
  videoViews,
}: HomeCinematicProps) {
  const name = displayName(config);
  // Recorte com a franja escura removida; se o painel trocar a foto, vale a do painel.
  const heroPhoto = config.images.heroPhoto?.trim() || "/uploads/hero-photo.png";
  const heroSrc = heroPhoto === "/uploads/hero-photo.png" ? "/uploads/hero-photo-cut.png" : heroPhoto;
  const slides = getHomeBannerSlides(config);
  const origem = slides.find((s) => s.tag === "Origem");
  const trajectory = (() => {
    const tagged = slides.filter((s) => s.tag && TRAJECTORY_TAGS.includes(s.tag));
    const pool = tagged.length ? tagged : slides.filter((s) => s.description && s !== origem);
    return pool.slice(0, 3);
  })();
  const metrics = config.about.metrics ?? [];
  const pautas = config.propostas ?? [];
  const news = config.news.slice(0, 3);
  const [featured, ...moreNews] = news;
  const videos = config.videos.slice(0, 3);

  return (
    <div id={ROOT_ID} className="mc-home" data-reveal-skip>
      <ScrollCraftRuntime rootId={ROOT_ID} />

      {/* 1 · Herói em camadas: contorno do estado, palavra, retrato, bandeira */}
      <section
        className="mc-hero"
        data-sc-act="pin"
        data-sc-span="2"
        data-sc-drift="#0b6e35"
        data-sc-spotlight
        aria-labelledby="mc-hero-title"
      >
        <div data-sc-stage className="mc-hero__stage">
          <div className="mc-hero__glow" aria-hidden="true" />
          <div className="mc-plane mc-plane--far" data-sc-parallax="-1.4" aria-hidden="true">
            <div className="mc-plane__ptr" style={{ "--d": 0.4 } as React.CSSProperties}>
              <svg viewBox={`0 0 ${route.width} ${route.height}`} className="mc-hero__state">
                <path d={route.outline} />
              </svg>
            </div>
          </div>
          <div className="mc-plane mc-plane--word" data-sc-parallax="-0.8" aria-hidden="true">
            <div className="mc-plane__ptr" style={{ "--d": 0.7 } as React.CSSProperties}>
              <span className="mc-hero__word">PIAUÍ</span>
            </div>
          </div>
          <div className="mc-plane mc-plane--subject" data-sc-parallax="-0.35">
            <div className="mc-plane__ptr" style={{ "--d": 1 } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="mc-hero__subject"
                src={heroSrc}
                alt={`${name} com a bandeira do Piauí`}
                width={609}
                height={887}
                fetchPriority="high"
              />
            </div>
          </div>
          <div className="mc-plane mc-plane--front" data-sc-parallax="1.1" aria-hidden="true">
            <div className="mc-plane__ptr" style={{ "--d": 1.6 } as React.CSSProperties}>
              <div className="mc-hero__ribbon" />
            </div>
          </div>
          <div className="mc-hero__scrim" aria-hidden="true" />

          <div className="sc-copy sc-copy--lead mc-hero__copy" data-sc-cue="0 0.62 0">
            <p className="mc-kicker">Professor · Doutor · Oficial R/2 do Exército</p>
            <h1 id="mc-hero-title" className="mc-hero__title">
              {name.replace(/^Dr\.\s*/i, "") !== name ? (
                <>
                  <span className="mc-hero__dr">Dr.</span> {name.replace(/^Dr\.\s*/i, "")}
                </>
              ) : (
                name
              )}
            </h1>
            <p className="mc-hero__sub">
              Jovem da periferia que transformou estudo e fé em serviço ao povo piauiense.
            </p>
            <div className="mc-hero__actions">
              <Link href={JOIN_HREF} className="mc-btn">
                {JOIN_LABEL}
              </Link>
              <a href="#pautas" className="mc-link">
                Ver as pautas
              </a>
            </div>
          </div>
          <p className="mc-hero__beat" data-sc-cue="0.58 1 0.18 0.08">
            Nasceu na periferia.
            <br />
            Chegou longe pelos estudos.
          </p>
        </div>
      </section>

      {/* 2 · Origem: a foto de infância, as palavras dele */}
      <section
        className="mc-origin"
        data-sc-act="pin"
        data-sc-span="2.1"
        data-sc-drift="#14301c"
        aria-labelledby="mc-origin-title"
      >
        <div data-sc-stage className="mc-origin__stage">
          {origem && (
            <figure className="mc-origin__photo" aria-hidden="true">
              <div className="mc-origin__photo-in" data-sc-parallax="-0.9">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={origem.src} alt="" style={{ objectPosition: getImageObjectPosition(origem.focus) }} />
              </div>
            </figure>
          )}
          <div className="mc-origin__scrim" aria-hidden="true" />
          <div className="mc-origin__copy">
            <h2
              id="mc-origin-title"
              className="mc-origin__line mc-origin__line--first"
              data-sc-cue="0 1 0 0.06"
              data-sc-kinetic="lines"
            >
              Nasci e fui criado na pobreza.
            </h2>
            <p className="mc-origin__line" data-sc-cue="0.28 1 0.12 0.06">
              Através dos estudos, servi ao meu país.
            </p>
            <p className="mc-origin__line mc-origin__line--strong" data-sc-cue="0.6 1 0.12 0.06">
              Preciso agora do seu apoio.
            </p>
          </div>
          {origem && (
            <p className="mc-origin__caption" data-sc-cue="0 1 0 0.08">
              Foto de infância de Maurício Soares
            </p>
          )}
        </div>
      </section>

      {/* 3 · Trajetória: fotos reais de serviço e os números do painel */}
      <section className="mc-path" aria-labelledby="mc-path-title">
        <div className="mc-wrap">
          <header className="mc-path__head" data-sc-in>
            <h2 id="mc-path-title" className="mc-h2">
              Não entrei na política
              <br />
              de paraquedas.
            </h2>
            <p className="mc-body">{plainSummary(config.about.shortText, 260)}</p>
          </header>

          <div className="mc-path__grid" data-sc-stagger="70">
            {trajectory.map((item, i) => (
              <article key={item.id} className={`mc-path__item mc-path__item--${i}`} data-sc-in>
                <div className="mc-path__media" data-sc-tilt="5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.title || item.alt}
                    loading="lazy"
                    style={{ objectPosition: getImageObjectPosition(item.focus) }}
                  />
                </div>
                {item.tag && <p className="mc-path__tag">{item.tag}</p>}
                {item.title && <h3 className="mc-path__title">{item.title}</h3>}
                {item.description && <p className="mc-path__text">{item.description}</p>}
              </article>
            ))}
          </div>

          {metrics.length > 0 && (
            <dl className="mc-ledger" data-sc-in data-sc-stagger="60">
              {metrics.map((m) => (
                <div key={m.id} className="mc-ledger__row">
                  <dt className="mc-ledger__label">{m.label}</dt>
                  <dd className="mc-ledger__value">
                    <CountUp value={m.value} />
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <p className="mc-path__more" data-sc-in>
            <Link href="/sobre" className="mc-link mc-link--light">
              Conhecer a história completa
            </Link>
          </p>
        </div>
      </section>

      {/* 4 · Pautas: trilho lateral */}
      {pautas.length > 0 && (
        <section
          id="pautas"
          className="mc-pautas"
          data-sc-act="pan"
          data-sc-span="3.2"
          data-sc-drift="#0d5a2d"
          aria-labelledby="mc-pautas-title"
        >
          <div data-sc-stage className="mc-pautas__stage">
            <div className="mc-pautas__rail" data-sc-pan="0.06">
              <div className="mc-pautas__intro">
                <h2 id="mc-pautas-title" className="mc-h2">
                  O que ele
                  <br />
                  defende.
                </h2>
                <p className="mc-body">
                  {pautas.length} pautas, uma de cada vez.
                </p>
              </div>
              {pautas.map((p, i) => {
                const img = propostaImages[p.id];
                return (
                  <article key={p.id} className="mc-pauta" style={{ "--k": i } as React.CSSProperties}>
                    <div className="mc-pauta__media">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt="" loading="lazy" />
                      ) : (
                        <span className="mc-pauta__star" aria-hidden="true" />
                      )}
                    </div>
                    <h3 className="mc-pauta__title">{p.title.trim()}</h3>
                    <p className="mc-pauta__text">{plainSummary(p.description)}</p>
                  </article>
                );
              })}
              <div className="mc-pautas__outro">
                <Link href="/propostas" className="mc-btn mc-btn--ghost">
                  Ler as propostas
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5 · PICO: o Piauí percorrido */}
      <PiauiRouteAct route={route} />

      {/* 6 · Notícias */}
      {featured && (
        <section className="mc-news" data-sc-act="flow" aria-labelledby="mc-news-title">
          <div className="mc-wrap">
            <header className="mc-news__head" data-sc-in>
              <h2 id="mc-news-title" className="mc-h2">
                Notícias
              </h2>
              <Link href="/noticias" className="mc-link mc-link--light">
                Todas as notícias
              </Link>
            </header>
            <div className="mc-news__grid">
              <article className="mc-news__featured">
                <Link
                  href={`/noticias/${featured.id}`}
                  className="mc-news__media"
                  data-sc-reveal="up"
                  data-sc-reveal-at="0.04 0.32"
                  aria-label={featured.title}
                >
                  <NewsImage item={featured} alt={featured.title} />
                </Link>
                <div className="mc-news__body" data-sc-in>
                  <p className="mc-news__meta">
                    {featured.category?.trim() && <span>{featured.category}</span>}
                    <time dateTime={featured.date}>{formatDate(featured.date)}</time>
                    {newsViews[featured.id] > 0 && (
                      <span>{newsViews[featured.id].toLocaleString("pt-BR")} leituras</span>
                    )}
                  </p>
                  <h3 className="mc-news__title">
                    <Link href={`/noticias/${featured.id}`}>{featured.title}</Link>
                  </h3>
                  <p className="mc-news__excerpt">{featured.excerpt}</p>
                </div>
              </article>
              <div className="mc-news__list" data-sc-stagger="70">
                {moreNews.map((item) => (
                  <article key={item.id} className="mc-news__item" data-sc-in>
                    <Link href={`/noticias/${item.id}`} className="mc-news__thumb" aria-label={item.title}>
                      <NewsImage item={item} alt={item.title} />
                    </Link>
                    <div>
                      <p className="mc-news__meta">
                        <time dateTime={item.date}>{formatDate(item.date)}</time>
                      </p>
                      <h3 className="mc-news__item-title">
                        <Link href={`/noticias/${item.id}`}>{item.title}</Link>
                      </h3>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6b · Vídeos */}
      {videos.length > 0 && (
        <section className="mc-videos" aria-labelledby="mc-videos-title">
          <div className="mc-wrap">
            <header className="mc-news__head" data-sc-in>
              <h2 id="mc-videos-title" className="mc-h2">
                Vídeos
              </h2>
              <a href={config.social.youtube?.trim()} target="_blank" rel="noopener noreferrer" className="mc-link mc-link--light">
                Canal no YouTube
              </a>
            </header>
            <div className="mc-videos__grid" data-sc-stagger="70">
              {videos.map((video) => (
                <div key={video.id} className="mc-videos__cell" data-sc-in>
                  <div data-sc-tilt="5">
                    <VideoCard video={video} initialCount={videoViews[video.id] ?? 0} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7 · Fecho: tudo para, um convite */}
      <section
        className="mc-close"
        data-sc-act="pin"
        data-sc-span="1.5"
        data-sc-drift="#0a6b33"
        aria-labelledby="mc-close-title"
      >
        <div data-sc-stage className="mc-close__stage" data-sc-spotlight>
          <div className="mc-close__copy" data-sc-cue="0 1 0 0">
            <h2 id="mc-close-title" className="mc-close__title">
              Venha fazer parte.
            </h2>
            <p className="mc-close__text">
              Entre no grupo e acompanhe cada agenda do {name} pelo Piauí.
            </p>
            <Link href={JOIN_HREF} className="mc-btn mc-btn--lg" data-sc-magnet="0.28" data-sc-rise="0">
              {JOIN_LABEL}
            </Link>
            <div className="mc-close__social">
              <SocialIcons social={config.social} variant="footer" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
