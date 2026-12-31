import { NextRequest, NextResponse } from "next/server";
import { rejectUnlessAdmin } from "@/lib/admin-auth";
import { getGrupoLeads } from "@/lib/grupo-leads";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const denied = rejectUnlessAdmin(request);
  if (denied) return denied;

  const leads = await getGrupoLeads();
  const sorted = [...leads].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json({ leads: sorted, total: sorted.length });
}
