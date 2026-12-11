"use client";

import { useMemo } from "react";
import { getPiauiOutline, makeProjector } from "@/lib/piaui-route";
import type { ActionVisit } from "@/lib/types";

interface VectorPiauiMapProps {
  visits: ActionVisit[];
  selectedVisitId: string | null;
  journeyActive: boolean;
  journeyIndex: number;
  chronologyVisits: ActionVisit[];
  onSelect: (visit: ActionVisit) => void;
  onBackground: () => void;
}

/**
 * Mapa do Piauí em vetor, sem serviço externo. Entra quando não há chave do
 * Mapbox: o estado em leve perspectiva, a rota cronológica, e um botão real por
 * agenda (teclado e leitor de tela incluídos), ligado ao mesmo painel lateral.
 */
export default function VectorPiauiMap({
  visits,
  selectedVisitId,
  journeyActive,
  journeyIndex,
  chronologyVisits,
  onSelect,
  onBackground,
}: VectorPiauiMapProps) {
  const { outline, width, height } = useMemo(() => getPiauiOutline(), []);
  const { project } = useMemo(() => makeProjector(), []);

  const points = useMemo(
    () =>
      visits.map((v) => {
        const [x, y] = project(v.longitude, v.latitude);
        return { v, x, y };
      }),
    [visits, project]
  );

  const route = useMemo(
    () =>
      chronologyVisits
        .map((v, i) => {
          const [x, y] = project(v.longitude, v.latitude);
          return `${i === 0 ? "M" : "L"}${x} ${y}`;
        })
        .join(""),
    [chronologyVisits, project]
  );

  const journeyId = journeyActive ? chronologyVisits[journeyIndex]?.id : null;
  const activeId = journeyId || selectedVisitId;

  return (
    <div className="mc-vmap" onClick={onBackground}>
      <div className="mc-vmap__plane" style={{ aspectRatio: `${width} / ${height}` }}>
        <svg viewBox={`0 0 ${width} ${height}`} className="mc-vmap__svg" role="img" aria-label="Mapa do Piauí com as agendas">
          <defs>
            <linearGradient id="mc-vmap-land" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#23b35a" />
              <stop offset="1" stopColor="#0b7a39" />
            </linearGradient>
          </defs>
          <path d={outline} className="mc-vmap__shadow" />
          <path d={outline} className="mc-vmap__land" />
          {route && <path d={route} className="mc-vmap__route" />}
        </svg>
        {points.map(({ v, x, y }) => (
          <button
            key={v.id}
            type="button"
            className={`mc-vmap__pin${v.id === activeId ? " is-active" : ""}`}
            style={{ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` }}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(v);
            }}
            aria-label={`${v.city}: ${v.title}`}
            aria-pressed={v.id === activeId}
          >
            <span className="mc-vmap__label">{v.city}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
