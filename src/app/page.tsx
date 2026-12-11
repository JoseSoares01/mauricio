import PageLayout from "@/components/PageLayout";
import HomeCinematic from "@/components/home/HomeCinematic";
import { getSiteConfig } from "@/lib/site-config";
import { getViews, getViewCount } from "@/lib/views";
import { resolvePropostaImages } from "@/lib/proposta-images.server";
import { getAcoesMapVisits } from "@/lib/acoes-data";
import { buildPiauiRoute } from "@/lib/piaui-route";
import "./home-cinematic.css";

export default async function HomePage() {
  const [config, views, acoes] = await Promise.all([
    getSiteConfig(),
    getViews(),
    getAcoesMapVisits(),
  ]);

  const route = buildPiauiRoute(acoes.visits, acoes.teresinaVisits.length);
  const propostaImages = resolvePropostaImages(config.propostas);
  const newsViews = Object.fromEntries(
    config.news.slice(0, 3).map((n) => [n.id, getViewCount(views, "news", n.id)])
  );
  const videoViews = Object.fromEntries(
    config.videos.map((v) => [v.id, getViewCount(views, "video", v.id)])
  );

  return (
    <PageLayout config={config}>
      <HomeCinematic
        config={config}
        route={route}
        propostaImages={propostaImages}
        newsViews={newsViews}
        videoViews={videoViews}
      />
    </PageLayout>
  );
}
