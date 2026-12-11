import PageLayout from "@/components/PageLayout";
import AgendaCalendar from "@/components/AgendaCalendar";
import CinematicPage from "@/components/cinematic/CinematicPage";
import PageHero from "@/components/cinematic/PageHero";
import { getSiteConfig } from "@/lib/site-config";
import type { AgendaEvent } from "@/lib/types";

/** Próximo compromisso a partir de hoje; sem nenhum futuro, o mais recente. */
function pickHighlight(events: AgendaEvent[]): { event: AgendaEvent; upcoming: boolean } | null {
  if (!events.length) return null;
  const today = new Date().toISOString().slice(0, 10);
  const sorted = [...events].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const next = sorted.find((e) => e.date >= today);
  return next ? { event: next, upcoming: true } : { event: sorted[sorted.length - 1], upcoming: false };
}

export default async function AgendaPage() {
  const config = await getSiteConfig();
  const highlight = pickHighlight(config.agenda);
  const d = highlight ? new Date(`${highlight.event.date}T12:00:00`) : null;

  return (
    <PageLayout config={config}>
      <CinematicPage slug="agenda">
        <PageHero
          id="agenda-title"
          kicker="Presença pública"
          title="Agenda"
          lede={
            highlight ? (
              <>
                {highlight.upcoming ? "Próximo compromisso" : "Último compromisso"}:{" "}
                <strong>{highlight.event.title}</strong>
                {highlight.event.location ? `, ${highlight.event.location}` : ""}
                {highlight.event.time ? `, às ${highlight.event.time}` : ""}.
              </>
            ) : (
              `Compromissos e encontros de ${config.site.title}.`
            )
          }
          object={
            d && (
              <span className="mc-object-date">
                <span className="mc-object-date__d mc-nums">{String(d.getDate()).padStart(2, "0")}</span>
                <span className="mc-object-date__m">
                  {d.toLocaleDateString("pt-BR", { month: "long" })}
                </span>
              </span>
            )
          }
        />
        <section className="mc-paper mc-agenda-page" aria-label="Calendário">
          <div className="mc-wrap" data-sc-in>
            <AgendaCalendar events={config.agenda} />
          </div>
        </section>
      </CinematicPage>
    </PageLayout>
  );
}
