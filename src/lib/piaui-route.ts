import { PIAUI_BOUNDARY_FEATURE } from "@/lib/piaui-boundary";
import type { ActionVisit } from "@/lib/types";

/**
 * Projeção do Piauí para o SVG da home cinematográfica.
 * Equiretangular com correção de cosseno na latitude média: para um estado
 * do tamanho do Piauí o erro é invisível e as coordenadas reais das agendas
 * caem exatamente sobre o contorno.
 */
export interface RouteStop {
  id: string;
  city: string;
  date: string;
  title: string;
  x: number;
  y: number;
  /** Fração (0..1) do comprimento da rota em que esta parada é alcançada. */
  at: number;
}

export interface PiauiRoute {
  width: number;
  height: number;
  outline: string;
  route: string;
  stops: RouteStop[];
  teresina: { x: number; y: number };
  cityCount: number;
  interiorCount: number;
  teresinaCount: number;
}

const WIDTH = 600;
const PAD = 18;
const TERESINA: [number, number] = [-42.8019, -5.0892];

function cityKey(city: string) {
  return city
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();
}

export function makeProjector() {
  const ring = PIAUI_BOUNDARY_FEATURE.geometry.coordinates[0];
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const [lng, lat] of ring) {
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }
  const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const spanX = (maxLng - minLng) * k;
  const spanY = maxLat - minLat;
  const scale = (WIDTH - PAD * 2) / spanX;
  const height = Math.round(spanY * scale + PAD * 2);
  const project = (lng: number, lat: number): [number, number] => [
    +(PAD + (lng - minLng) * k * scale).toFixed(1),
    +(PAD + (maxLat - lat) * scale).toFixed(1),
  ];
  return { ring, project, height };
}

export function buildPiauiRoute(visits: ActionVisit[], teresinaCount: number): PiauiRoute {
  const { ring, project, height } = makeProjector();

  const outline =
    ring
      .map(([lng, lat], i) => {
        const [x, y] = project(lng, lat);
        return `${i === 0 ? "M" : "L"}${x} ${y}`;
      })
      .join("") + "Z";

  const ordered = [...visits]
    .filter((v) => Number.isFinite(v.latitude) && Number.isFinite(v.longitude))
    .sort((a, b) => (a.date || "").localeCompare(b.date || "") || a.id.localeCompare(b.id));

  // Paradas consecutivas na mesma cidade viram um ponto só na linha.
  const points: Array<Omit<RouteStop, "at">> = [];
  for (const v of ordered) {
    const [x, y] = project(v.longitude, v.latitude);
    const last = points[points.length - 1];
    if (last && cityKey(last.city) === cityKey(v.city)) continue;
    points.push({ id: v.id, city: v.city, date: v.date, title: v.title, x, y });
  }

  let total = 0;
  const cumulative = points.map((p, i) => {
    if (i > 0) total += Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y);
    return total;
  });

  const stops: RouteStop[] = points.map((p, i) => ({
    ...p,
    at: total > 0 ? +(cumulative[i] / total).toFixed(4) : 0,
  }));

  const route = stops.map((s, i) => `${i === 0 ? "M" : "L"}${s.x} ${s.y}`).join("");
  const [tx, ty] = project(TERESINA[0], TERESINA[1]);

  return {
    width: WIDTH,
    height,
    outline,
    route,
    stops,
    teresina: { x: tx, y: ty },
    cityCount: new Set(ordered.map((v) => cityKey(v.city))).size,
    interiorCount: ordered.length,
    teresinaCount,
  };
}

/** Só o contorno projetado, para planos de fundo e o mapa vetorial. */
export function getPiauiOutline(): { outline: string; width: number; height: number } {
  const { ring, project, height } = makeProjector();
  const outline =
    ring
      .map(([lng, lat], i) => {
        const [x, y] = project(lng, lat);
        return `${i === 0 ? "M" : "L"}${x} ${y}`;
      })
      .join("") + "Z";
  return { outline, width: WIDTH, height };
}
