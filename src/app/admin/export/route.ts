import { getSupabase } from "@/lib/supabase";
import { adminFor, logActivity } from "@/lib/admin-auth";
import { TYPES, formatDate, typeOf } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

/* Quote every cell; stop spreadsheet apps treating answers as formulas */
function cell(v: unknown) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const admin = await adminFor("export");
  if (!admin) return new Response("Not allowed", { status: 403 });

  const key = new URL(req.url).searchParams.get("type");
  if (!TYPES.some((t) => t.key === key)) return new Response("Unknown type", { status: 400 });
  const t = typeOf(key);

  const { data, error } = await getSupabase()
    .from("submissions")
    .select("*")
    .eq("type", t.key)
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.error("[commons:admin]", error?.message);
    return new Response("Could not export", { status: 500 });
  }

  const head = ["Received", "Status", ...t.fields.map((f) => f.label), "Notes"];
  const lines = [
    head.map(cell).join(","),
    ...data.map((r) =>
      [formatDate(r.created_at), r.status, ...t.fields.map((f) => r[f.key]), r.notes].map(cell).join(","),
    ),
  ];
  await logActivity(admin.email, "exported", { type: "submissions", id: t.key }, `${data.length} rows`);
  const date = new Date().toISOString().slice(0, 10);

  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="commons-${t.key}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}