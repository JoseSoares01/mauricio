import { NextRequest, NextResponse } from "next/server";
import { createAdminToken, isAdminConfigured, verifyAdminPassword } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isAdminConfigured()) {
    console.error("Defina ADMIN_PASSWORD e ADMIN_SESSION_SECRET (mínimo 32 caracteres).");
    return NextResponse.json({ error: "Acesso ao painel não configurado." }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  if (!verifyAdminPassword(body?.password)) {
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  return NextResponse.json({ token: createAdminToken() });
}
