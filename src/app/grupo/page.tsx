import Image from "next/image";
import { getSiteConfig } from "@/lib/site-config";
import Header from "@/components/Header";
import GrupoLeadForm, { GrupoBrandHeader } from "@/components/GrupoLeadForm";
import type { Metadata } from "next";
import CinematicPage from "@/components/cinematic/CinematicPage";
import { getPiauiOutline } from "@/lib/piaui-route";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: `Grupo de Apoio | ${config.site.title}`,
    description: config.whatsappGroup?.subtitle || "Entre no grupo de WhatsApp",
  };
}

export default async function GrupoPage() {
  const config = await getSiteConfig();
  const grupo = config.whatsappGroup!;

  if (!grupo.enabled) {
    return (
      <>
        <Header menu={config.menu} />
        <main className="grupo-page" data-reveal-skip>
          <div className="grupo-page-inner grupo-page-disabled">
            <p>Esta página está temporariamente indisponível.</p>
          </div>
        </main>
      </>
    );
  }

  const { outline, width, height } = getPiauiOutline();
  const heroImage =
    !grupo.desktopHeroImage || grupo.desktopHeroImage === "/uploads/hero-mauricio-original.png"
      ? "/uploads/hero-photo-cut.png"
      : grupo.desktopHeroImage;
  const isCutout = heroImage.endsWith(".png");

  return (
    <>
      <Header menu={config.menu} />
      <main className="grupo-page mc-grupo" data-reveal-skip>
        <CinematicPage slug="grupo">
          <div className="grupo-page-inner mc-grupo__inner" data-sc-spotlight>
            <section className="grupo-content mc-grupo__content" data-sc-stagger="60">
              <div data-sc-in>
                <GrupoBrandHeader config={grupo} />
              </div>

              <h1 className="grupo-headline" data-sc-in>
                <span className="grupo-headline-line">{grupo.headlineBefore}</span>
                <span className="grupo-headline-highlight">{grupo.headlineHighlight}</span>
                <span className="grupo-headline-line">{grupo.headlineAfter}</span>
              </h1>

              <p className="grupo-subtitle" data-sc-in>{grupo.subtitle}</p>

              <div data-sc-in>
                <GrupoLeadForm config={grupo} />
              </div>

              <p className="grupo-footer-note" data-sc-in>{grupo.footerNote}</p>
            </section>

            <aside className="mc-grupo__scene" aria-hidden>
              <div className="mc-band__ptr" style={{ "--d": 0.4 } as React.CSSProperties}>
                <svg viewBox={`0 0 ${width} ${height}`} className="mc-grupo__state">
                  <path d={outline} />
                </svg>
              </div>
              <div className="mc-band__ptr" style={{ "--d": 0.8 } as React.CSSProperties}>
                <span className="mc-grupo__word">PIAUÍ</span>
              </div>
              <div className="mc-band__ptr" style={{ "--d": 1.1 } as React.CSSProperties}>
                {isCutout ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={heroImage} alt="" className="mc-grupo__subject" />
                ) : (
                  <Image src={heroImage} alt="" fill className="mc-grupo__photo" sizes="55vw" unoptimized priority />
                )}
              </div>
              <div className="mc-grupo__ribbon" />
            </aside>
          </div>
        </CinematicPage>
      </main>
    </>
  );
}
