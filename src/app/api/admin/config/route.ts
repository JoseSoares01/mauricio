import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { rejectUnlessAdmin } from "@/lib/admin-auth";
import { getSiteConfigFresh, saveSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const denied = rejectUnlessAdmin(request);
  if (denied) return denied;
  const config = await getSiteConfigFresh();
  return NextResponse.json(config);
}

export async function PUT(request: NextRequest) {
  const denied = rejectUnlessAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    await saveSiteConfig(body);
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao salvar";
    console.error("Erro ao salvar config:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
