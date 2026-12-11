import ScrollCraftRuntime from "@/components/home/ScrollCraftRuntime";
// Vocabulário compartilhado com a home (botões, títulos, ledger, rota) + o das páginas.
import "@/app/home-cinematic.css";
import "@/app/site-pages.css";

/**
 * Raiz das páginas internas no sistema scroll-craft: monta o motor só aqui e
 * desliga os efeitos antigos de revelar palavra por palavra (data-reveal-skip),
 * porque as páginas agora usam data-sc-in, cues e parallax do motor.
 */
export default function CinematicPage({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const id = `mc-page-${slug}`;
  return (
    <div id={id} className={`mc-page mc-page--${slug}`} data-reveal-skip>
      <ScrollCraftRuntime rootId={id} />
      {children}
    </div>
  );
}
