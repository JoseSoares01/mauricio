import { createHash, createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

const SESSION_SECONDS = 12 * 60 * 60;
const MIN_SECRET_LENGTH = 32;

type AdminEnv = { password: string; secret: string };

/** Sem as duas variáveis ninguém entra: não há senha padrão. */
function getAdminEnv(): AdminEnv | null {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!password || !secret || secret.length < MIN_SECRET_LENGTH) return null;
  return { password, secret };
}

function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/** A senha entra na assinatura para que trocá-la encerre as sessões abertas. */
function sign(expiresAt: string, { password, secret }: AdminEnv): string {
  return createHmac("sha256", secret).update(JSON.stringify([expiresAt, password])).digest("hex");
}

export function isAdminConfigured(): boolean {
  return getAdminEnv() !== null;
}

export function verifyAdminPassword(password: unknown): boolean {
  const env = getAdminEnv();
  return !!env && typeof password === "string" && safeEqual(password, env.password);
}

export function createAdminToken(): string {
  const env = getAdminEnv();
  if (!env) throw new Error("ADMIN_PASSWORD e ADMIN_SESSION_SECRET não configuradas.");
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return `${expiresAt}.${sign(expiresAt, env)}`;
}

export function verifyAdminToken(token: string | null): boolean {
  const env = getAdminEnv();
  const match = token?.match(/^(\d{1,12})\.([0-9a-f]{64})$/);
  if (!env || !match) return false;
  const [, expiresAt, signature] = match;
  return safeEqual(signature, sign(expiresAt, env)) && Number(expiresAt) > Date.now() / 1000;
}

/** Devolve a resposta 401 a enviar, ou null se o pedido vier de um admin autenticado. */
export function rejectUnlessAdmin(request: Request): NextResponse | null {
  if (verifyAdminToken(request.headers.get("x-admin-token"))) return null;
  return NextResponse.json({ error: "Sessão inválida ou expirada. Entre novamente." }, { status: 401 });
}
