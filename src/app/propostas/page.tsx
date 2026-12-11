import type { Metadata } from "next";
import PageLayout from "@/components/PageLayout";
import CinematicPage from "@/components/cinematic/CinematicPage";
import PageHero from "@/components/cinematic/PageHero";
import PropostasCatalog from "@/components/PropostasCatalog";
import { getSiteConfig } from "@/lib/site-config";
import { getPropostaCardTheme } from "@/lib/proposta-images";
import { resolvePropostaImage } from "@/lib/proposta-images.server";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: "Propostas",
    description: `Conheça as principais propostas e compromissos de ${config.site.title} para o Piauí e o Brasil.`,
  };
}

export default async function PropostasPage() {
  const config = await getSiteConfig();
  const catalogItems = config.propostas.map((item, index) => ({
    item,
    index,
    imageSrc: resolvePropostaImage(item.title),
    theme: getPropostaCardTheme(index),
  }));

  return (
    <PageLayout config={config}>
      <CinematicPage slug="propostas">
        <PageHero
          id="propostas-title"
          kicker="Compromissos"
          title="Propostas"
          lede="As pautas que guiam o trabalho, com os projetos e documentos de cada uma."
          object={
            <span className="mc-object-doc">
              <span className="mc-object-doc__sheet mc-object-doc__sheet--back" />
              <span className="mc-object-doc__sheet">
                <span className="mc-object-doc__n mc-nums">{config.propostas.length}</span>
                <span className="mc-object-doc__lines" />
              </span>
            </span>
          }
        />
        <section className="mc-paper mc-propostas-page" aria-label="Catálogo de propostas">
          <div className="mc-wrap" data-sc-in>
            <PropostasCatalog items={catalogItems} />
          </div>
        </section>
      </CinematicPage>
    </PageLayout>
  );
}
