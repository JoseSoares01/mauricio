import { promises as fs } from "fs";
import path from "path";
import { unstable_noStore as noStore } from "next/cache";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { isGithubStorageEnabled, readTextFileFromGitHub } from "./github-storage";

export type GrupoLead = {
  id: string;
  name: string;
  phone: string;
  city: string;
  createdAt: string;
};

/** Situação do arquivo antigo, que ficava no repositório público. */
export type LegacyLeadsStatus = "absent" | "copied" | "error";

type StoredLeads = { leads: GrupoLead[]; etag: string | null };

const BLOB_PATHNAME = "grupo-leads.json";
/** Só para desenvolvimento; a pasta está no .gitignore. */
const LOCAL_PATH = path.join(process.cwd(), ".data", "grupo-leads.json");
/** Arquivo público antigo: apenas leitura, nunca mais gravado. */
const LEGACY_PATH = "data/grupo-leads.json";
const MAX_WRITE_ATTEMPTS = 8;

export class LeadsStorageNotConfiguredError extends Error {
  constructor() {
    super("Armazenamento privado de leads não configurado na Vercel.");
    this.name = "LeadsStorageNotConfiguredError";
  }
}

/**
 * Credencial do Blob PRIVADO de leads. É separada da BLOB_READ_WRITE_TOKEN,
 * que pertence ao Blob público de imagens. Null fora da Vercel (usa o disco).
 */
function privateBlobAuth(): { token: string } | { storeId: string } | null {
  const token = process.env.LEADS_BLOB_READ_WRITE_TOKEN || process.env.LEADS_READ_WRITE_TOKEN;
  if (token) return { token };

  const storeId = process.env.LEADS_BLOB_STORE_ID || process.env.LEADS_STORE_ID;
  if (storeId) return { storeId };

  // Falha fechada: em produção nunca cair para um armazenamento público.
  if (process.env.VERCEL === "1") throw new LeadsStorageNotConfiguredError();
  return null;
}

function parseLeads(raw: string): GrupoLead[] {
  const data: unknown = JSON.parse(raw);
  // Lançar em vez de devolver [] evita sobrescrever um arquivo que não entendemos.
  if (!Array.isArray(data)) throw new Error("Arquivo de leads em formato inesperado.");
  return data
    .filter((item): item is GrupoLead => !!item && typeof item === "object")
    .map((item) => ({
      id: String(item.id || ""),
      name: String(item.name || ""),
      phone: String(item.phone || ""),
      city: String(item.city || ""),
      createdAt: String(item.createdAt || ""),
    }))
    .filter((item) => item.id && item.name && item.phone && item.city);
}

async function readFileIfExists(filePath: string): Promise<string | null> {
  try {
    return await fs.readFile(filePath, "utf-8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function readStoredLeads(): Promise<StoredLeads> {
  const auth = privateBlobAuth();
  if (!auth) {
    const raw = await readFileIfExists(LOCAL_PATH);
    return { leads: raw ? parseLeads(raw) : [], etag: null };
  }

  const result = await get(BLOB_PATHNAME, { access: "private", useCache: false, ...auth });
  if (!result) return { leads: [], etag: null };
  if (result.statusCode !== 200) throw new Error("Resposta inesperada ao ler os leads.");
  return {
    leads: parseLeads(await new Response(result.stream).text()),
    // Compressão no caminho pode marcar o ETag como fraco (W/), que o ifMatch não aceita.
    etag: result.blob.etag.replace(/^W\//, ""),
  };
}

async function writeStoredLeads(leads: GrupoLead[], etag: string | null): Promise<void> {
  const content = `${JSON.stringify(leads, null, 2)}\n`;
  const auth = privateBlobAuth();
  if (!auth) {
    await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await fs.writeFile(LOCAL_PATH, content, "utf-8");
    return;
  }

  await put(BLOB_PATHNAME, content, {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    // Só grava se ninguém mudou o arquivo desde a leitura (ou se ele ainda não existe).
    ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
    ...auth,
  });
}

/** Acrescenta os leads que faltam, relendo o arquivo se outra gravação chegar antes. */
async function addLeads(incoming: GrupoLead[]): Promise<GrupoLead[]> {
  for (let attempt = 1; ; attempt++) {
    const { leads, etag } = await readStoredLeads();
    const known = new Set(leads.map((lead) => lead.id));
    const missing = incoming.filter((lead) => !known.has(lead.id));
    if (missing.length === 0) return leads;

    const next = [...leads, ...missing];
    try {
      await writeStoredLeads(next, etag);
      return next;
    } catch (error) {
      const conflict =
        error instanceof BlobPreconditionFailedError ||
        // Na criação, o conflito é outro cadastro ter criado o arquivo primeiro.
        (!etag && (await readStoredLeads()).etag !== null);
      if (!conflict || attempt >= MAX_WRITE_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, Math.random() * 100 * attempt));
    }
  }
}

async function readLegacyLeads(): Promise<GrupoLead[] | null> {
  const raw = isGithubStorageEnabled()
    ? await readTextFileFromGitHub(LEGACY_PATH)
    : await readFileIfExists(path.join(process.cwd(), LEGACY_PATH));
  return raw ? parseLeads(raw) : null;
}

/**
 * Leads para o painel. Enquanto o arquivo público antigo existir, copia dele
 * o que ainda faltar no armazenamento privado.
 */
export async function getGrupoLeads(): Promise<{
  leads: GrupoLead[];
  legacyFile: LegacyLeadsStatus;
}> {
  noStore();
  let legacy: GrupoLead[] | null;
  try {
    legacy = await readLegacyLeads();
  } catch (error) {
    console.error("Falha ao ler o arquivo antigo de leads:", error);
    return { leads: (await readStoredLeads()).leads, legacyFile: "error" };
  }

  return {
    leads: await addLeads(legacy ?? []),
    legacyFile: legacy ? "copied" : "absent",
  };
}

export async function appendGrupoLead(lead: GrupoLead): Promise<void> {
  noStore();
  await addLeads([lead]);
}
