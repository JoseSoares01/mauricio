import { Suspense } from "react";
import type { Metadata } from "next";
import PageLayout from "@/components/PageLayout";
import ActionMapPage from "@/components/action-map/ActionMapPage";
import { getAcoesMapVisits } from "@/lib/acoes-data";
import { getSiteConfig } from "@/lib/site-config";
import { buildPiauiRoute } from "@/lib/piaui-route";
import CinematicPage from "@/components/cinematic/CinematicPage";
import PiauiRouteAct from "@/components/home/PiauiRouteAct";

export const metadata: Metadata = {
  title: "Mapa de Atuação",
  description: "Acompanhe visitas, ações e agendas pelo estado do Piauí.",
};

function ActionMapFallback() {
  return (
    <div className="container-site py-32 text-center text-gray-600">Carregando mapa de atuação...</div>
  );
}

export default async function MapaDeAtuacaoPage() {
  const config = await getSiteConfig();
  const { visits, teresinaVisits } = await getAcoesMapVisits();

  const route = buildPiauiRoute(visits, teresinaVisits.length);

  return (
    <PageLayout config={config}>
      <CinematicPage slug="mapa">
        <PiauiRouteAct
          route={route}
          span={2.8}
          headingLevel="h1"
          endHref="#explorar"
          endLabel="Explorar agenda por agenda"
        />
        <section id="explorar" className="mc-paper mc-map-page" aria-label="Mapa interativo">
          <Suspense fallback={<ActionMapFallback />}>
            <ActionMapPage
              visits={visits}
              teresinaVisits={teresinaVisits}
              news={config.news}
              siteTitle={config.site.title}
              mapImage={config.actionMap.mapImage || "/uploads/piaui-3d-map-premium.png"}
            />
          </Suspense>
        </section>
      </CinematicPage>
    </PageLayout>
  );
}
