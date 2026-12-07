import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

// Read-only check used by the keep-alive job. Returns no data.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { error } = await getSupabase()
      .from("submissions")
      .select("id", { head: true, count: "exact" })
      .limit(1);
    if (error) {
      console.error("[commons:health]", error.message);
      return NextResponse.json({ ok: false }, { status: 503 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}