import { NextRequest, NextResponse } from "next/server";
import { rejectUnlessAdmin } from "@/lib/admin-auth";
import { getGrupoLeads, LeadsStorageNotConfiguredError } from "@/lib/grupo-leads";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
  const denied = rejectUnlessAdmin(request);
  if (denied) return denied;

  try {
    const { leads, legacyFile } = await getGrupoLeads();
    const sorted = [...leads].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return NextResponse.json(
      { leads: sorted, total: sorted.length, legacyFile },
      { headers: NO_STORE }
    );
  } catch (error) {
    console.error("Falha ao carregar leads:", error);
    const notConfigured = error instanceof LeadsStorageNotConfiguredError;
    return NextResponse.json(
      { error: notConfigured ? error.message : "Não foi possível carregar os leads." },
      { status: notConfigured ? 503 : 500, headers: NO_STORE }
    );
  }
}
