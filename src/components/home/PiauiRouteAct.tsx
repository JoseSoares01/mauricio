"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PiauiRoute } from "@/lib/piaui-route";

const LAYERS = 14;
/** Janela do ato em que a rota é desenhada. Antes: silêncio. Depois: chegada. */
const DRAW_FROM = 0.12;
const DRAW_TO = 0.84;

function shortDate(date: string) {
  const d = new Date(`${date}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
}

/**
 * O movimento-assinatura da home: a rolagem desenha a rota real das agendas
 * sobre um Piauí extrudado em camadas, carimbando cada cidade na ordem em que
 * foi visitada. O motor scroll-craft fixa o ato e publica --sc-p; este
 * componente só lê esse valor.
 */
interface PiauiRouteActProps {
  route: PiauiRoute;
  span?: number;
  /** Na página do mapa o título do ato é o h1 da página. */
  headingLevel?: "h1" | "h2";
  endHref?: string;
  endLabel?: string;
}

export default function PiauiRouteAct({
  route,
  span = 4.2,
  headingLevel = "h2",
  endHref = "/mapa-de-atuacao",
  endLabel = "Ver o mapa de atuação",
}: PiauiRouteActProps) {
  const Heading = headingLevel;
  const actRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  // Sem JS a rota aparece inteira: o estado inicial é o final.
  const [reached, setReached] = useState(route.stops.length);

  useEffect(() => {
    const act = actRef.current;
    const stage = stageRef.current;
    const path = pathRef.current;
    if (!act || !stage || !path) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let lastN = -1;
    let lastP = -1;

    const apply = (p: number) => {
      const r = reduced ? 1 : Math.min(1, Math.max(0, (p - DRAW_FROM) / (DRAW_TO - DRAW_FROM)));
      stage.style.setProperty("--mc-p", (reduced ? 0.6 : p).toFixed(4));
      stage.style.setProperty("--mc-r", r.toFixed(4));
      path.style.strokeDashoffset = (1 - r).toFixed(4);
      let n = 0;
      for (const s of route.stops) if (r >= s.at - 0.0005 && r > 0) n++;
      if (n !== lastN) {
        lastN = n;
        setReached(n);
      }
    };

    const tick = () => {
      const p = parseFloat(act.style.getPropertyValue("--sc-p") || "0");
      if (p !== lastP) {
        lastP = p;
        apply(p);
      }
      frame = requestAnimationFrame(tick);
    };

    // Só roda enquanto o ato está perto da tela.
    const io = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
      },
      { rootMargin: "50% 0px" }
    );
    apply(0);
    io.observe(act);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [route.stops]);

  const current = reached > 0 ? route.stops[reached - 1] : null;
  const ledger = route.stops.slice(0, reached).slice(-6).reverse();
  const reachedCities = new Set(
    route.stops.slice(0, reached).map((s) => s.city.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase())
  ).size;
  const done = reached >= route.stops.length;
  const vb = `0 0 ${route.width} ${route.height}`;

  return (
    <section
      ref={actRef}
      id="mapa"
      className="mc-route"
      data-sc-act="pin"
      data-sc-span={String(span)}
      data-sc-drift="#053a1d"
      aria-labelledby="mc-route-title"
    >
      <div ref={stageRef} data-sc-stage className="mc-route__stage">
        <div className="mc-route__copy" data-sc-cue="0 0.86 0 0.06">
          <Heading id="mc-route-title" className="mc-route__title">
            Do litoral ao extremo sul,
            <br />
            cidade por cidade.
          </Heading>
          <p className="mc-route__lede">
            A linha segue as agendas publicadas no mapa de atuação, na ordem em que aconteceram.
          </p>
        </div>

        <div className="mc-route__scene" aria-hidden="true">
          <div
            className="mc-route__map"
            style={{ "--mc-ar": (route.width / route.height).toFixed(4) } as React.CSSProperties}
          >
            {Array.from({ length: LAYERS }, (_, i) => (
              <svg
                key={i}
                className="mc-route__layer"
                viewBox={vb}
                style={{ "--i": LAYERS - i } as React.CSSProperties}
              >
                <path d={route.outline} />
              </svg>
            ))}
            <svg className="mc-route__top" viewBox={vb}>
              <defs>
                <linearGradient id="mc-land" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#23b35a" />
                  <stop offset="0.55" stopColor="#129547" />
                  <stop offset="1" stopColor="#0b7a39" />
                </linearGradient>
              </defs>
              <path className="mc-route__land" d={route.outline} />
              <path
                ref={pathRef}
                className="mc-route__line"
                d={route.route}
                pathLength={1}
                style={{ strokeDashoffset: 0 }}
              />
              <g className={`mc-route__capital${done ? " is-on" : ""}`}>
                <circle cx={route.teresina.x} cy={route.teresina.y} r="16" />
                <circle cx={route.teresina.x} cy={route.teresina.y} r="6" />
              </g>
              {route.stops.map((s, i) => (
                <circle
                  key={s.id}
                  className={`mc-route__dot${i < reached ? " is-on" : ""}${i === reached - 1 ? " is-head" : ""}`}
                  cx={s.x}
                  cy={s.y}
                  r="5"
                />
              ))}
            </svg>
            {current && (
              <div
                className="mc-route__pin"
                style={{
                  left: `${(current.x / route.width) * 100}%`,
                  top: `${(current.y / route.height) * 100}%`,
                }}
              >
                <span className="mc-route__pin-card">
                  <strong>{current.city}</strong>
                  <span>{shortDate(current.date)}</span>
                </span>
              </div>
            )}
          </div>
        </div>

        <aside className="mc-route__ledger" aria-live="off">
          <p className="mc-route__count">
            <span className="mc-route__count-n">{reachedCities}</span>
            <span className="mc-route__count-of">de {route.cityCount} cidades</span>
          </p>
          <ol className="mc-route__list">
            {ledger.map((s) => (
              <li key={s.id}>
                <span className="mc-route__list-city">{s.city}</span>
                <span className="mc-route__list-title">{s.title}</span>
              </li>
            ))}
          </ol>
        </aside>

        <div className="mc-route__end" data-sc-cue="0.86 1 0.06 0.04">
          <p className="mc-route__end-line">
            {route.interiorCount} agendas pelo interior. {route.teresinaCount} ações em Teresina.
          </p>
          <Link href={endHref} className="mc-link mc-link--light">
            {endLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
