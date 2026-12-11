import Link from "next/link";
import PageLayout from "@/components/PageLayout";
import AboutGallery from "@/components/AboutGallery";
import FocusedImage from "@/components/FocusedImage";
import CinematicPage from "@/components/cinematic/CinematicPage";
import CountUp from "@/components/home/CountUp";
import { getSiteConfig } from "@/lib/site-config";
import { getImageObjectPosition } from "@/lib/image-focus";
import { getPiauiOutline } from "@/lib/piaui-route";
import { emphasizeQualifications } from "@/lib/emphasize-qualifications";

const DEFAULT_CUT = "/uploads/hero-photo-cut.png";

export default async function SobrePage() {
  const config = await getSiteConfig();
  const about = config.about;
  const name = about.pageHeading?.trim() || config.site.title || "Dr. Maurício Soares";
  const nickname = config.site.subtitle?.trim() || "";
  const { outline, width, height } = getPiauiOutline();

  const paragraphs = (about.introText || about.fullText || "")
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  // Os itens "• ..." do texto viram uma lista de pautas de verdade.
  const bullets = paragraphs.filter((p) => p.startsWith("•")).map((p) => p.replace(/^•\s*/, "").replace(/\.$/, ""));
  const prose = paragraphs.filter((p) => !p.startsWith("•") && !/^principais pautas:?$/i.test(p));
  const [lead, ...body] = prose;

  const portrait = about.introImage?.trim() || config.images.heroPhotoOriginal || config.images.heroPhoto;
  const timeline = about.timeline ?? [];
  const metrics = about.metrics ?? [];

  return (
    <PageLayout config={config}>
      <CinematicPage slug="sobre">
        {/* Herói: o retrato entre o estado e o apelido */}
        <section className="mc-about-hero" data-sc-act="pin" data-sc-span="1.6" data-sc-spotlight aria-labelledby="sobre-title">
          <div data-sc-stage className="mc-about-hero__stage">
            <div className="mc-plane" data-sc-parallax="-1.3" aria-hidden="true">
              <div className="mc-band__ptr" style={{ "--d": 0.4 } as React.CSSProperties}>
                <svg viewBox={`0 0 ${width} ${height}`} className="mc-about-hero__state">
                  <path d={outline} />
                </svg>
              </div>
            </div>
            {nickname && (
              <div className="mc-plane" data-sc-parallax="-0.7" aria-hidden="true">
                <div className="mc-band__ptr" style={{ "--d": 0.8 } as React.CSSProperties}>
                  <span className="mc-about-hero__word">{nickname}</span>
                </div>
              </div>
            )}
            <div className="mc-plane" data-sc-parallax="-0.3">
              <div className="mc-band__ptr" style={{ "--d": 1.1 } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="mc-about-hero__subject" src={DEFAULT_CUT} alt={name} width={609} height={887} fetchPriority="high" />
              </div>
            </div>
            <div className="mc-about-hero__front" aria-hidden="true" />
            <div className="mc-about-hero__copy" data-sc-cue="0 0.7 0">
              <p className="mc-kicker">{about.pageEyebrow?.trim() || "Conheça"}</p>
              <h1 id="sobre-title" className="mc-about-hero__title">{name}</h1>
              <p className="mc-about-hero__lede">
                {about.pageSubtitle?.trim() || "Da periferia à vida pública, pelos estudos e pela fé."}
              </p>
            </div>
            <p className="mc-about-hero__beat" data-sc-cue="0.62 1 0.15 0.06">
              Oficial, professor, cientista.
              <br />
              E jovem da periferia.
            </p>
          </div>
        </section>

        {/* Texto: leitura de verdade, medida curta, retrato ao lado */}
        <section className="mc-about-intro" aria-label="Apresentação">
          <div className="mc-wrap mc-about-intro__grid">
            {portrait && (
              <figure className="mc-about-intro__photo" data-sc-reveal="up" data-sc-reveal-at="0 0.3">
                <FocusedImage
                  src={portrait}
                  alt={name}
                  fill
                  focus={{ imageFocusX: about.introImageFocusX, imageFocusY: about.introImageFocusY, imageZoom: about.introImageZoom }}
                  className="object-cover"
                  sizes="(max-width: 900px) 100vw, 40vw"
                  unoptimized
                />
              </figure>
            )}
            <div className="mc-about-intro__text" data-sc-stagger="60">
              {lead && <p className="mc-about-intro__lead" data-sc-in>{emphasizeQualifications(lead, "mc-em")}</p>}
              {body.map((p, i) => (
                <p key={i} className="mc-about-intro__body" data-sc-in>
                  {emphasizeQualifications(p, "mc-em")}
                </p>
              ))}
            </div>
          </div>
        </section>

        {bullets.length > 0 && (
          <section className="mc-about-causes" aria-labelledby="sobre-pautas">
            <div className="mc-wrap">
              <h2 id="sobre-pautas" className="mc-h2" data-sc-in>
                Principais pautas
              </h2>
              <ol className="mc-about-causes__list" data-sc-stagger="45">
                {bullets.map((b, i) => (
                  <li key={i} data-sc-in>
                    <span className="mc-about-causes__n mc-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ol>
              <p className="mc-about-causes__more" data-sc-in>
                <Link href="/propostas" className="mc-link mc-link--dark">
                  Ler as propostas completas
                </Link>
              </p>
            </div>
          </section>
        )}

        {metrics.length > 0 && (
          <section className="mc-about-metrics" aria-label="Números">
            <div className="mc-wrap">
              <dl className="mc-ledger mc-ledger--dark" data-sc-in data-sc-stagger="60">
                {metrics.map((m) => (
                  <div key={m.id} className="mc-ledger__row">
                    <dt className="mc-ledger__label">{m.label}</dt>
                    <dd className="mc-ledger__value">
                      <CountUp value={m.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {about.showGallery !== false && (
          <div className="mc-about-gallery">
            <AboutGallery eyebrow={about.galleryEyebrow} title={about.galleryTitle} items={about.gallery ?? []} />
          </div>
        )}

        {/* Trajetória: a linha do tempo se desenha conforme a rolagem */}
        {about.showTimeline !== false && timeline.length > 0 && (
          <section className="mc-timeline" data-sc-act="flow" aria-labelledby="sobre-trajetoria">
            <div className="mc-wrap">
              <header className="mc-timeline__head" data-sc-in>
                <h2 id="sobre-trajetoria" className="mc-h2">
                  {about.timelineTitle?.trim() || "A trajetória"}
                </h2>
              </header>
              <div className="mc-timeline__track">
                <span className="mc-timeline__line" aria-hidden="true" />
                {timeline.map((item, i) => (
                  <article key={item.id} className={`mc-timeline__row${i % 2 ? " is-alt" : ""}`} data-sc-in>
                    <span className="mc-timeline__dot" aria-hidden="true" />
                    <div className="mc-timeline__copy">
                      {item.year && <p className="mc-timeline__year">{item.year}</p>}
                      <h3 className="mc-timeline__title">{item.title}</h3>
                      <p className="mc-timeline__text">{item.text}</p>
                    </div>
                    {item.image && (
                      <div className="mc-timeline__media">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          style={{ objectPosition: getImageObjectPosition(item) }}
                        />
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="mc-endcap" aria-label="Convite">
          <div className="mc-wrap mc-endcap__inner" data-sc-in>
            <p className="mc-endcap__line">Quer acompanhar de perto?</p>
            <Link href="/grupo" className="mc-btn">
              Entrar no grupo
            </Link>
          </div>
        </section>
      </CinematicPage>
    </PageLayout>
  );
}
