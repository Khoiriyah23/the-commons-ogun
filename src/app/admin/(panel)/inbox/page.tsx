import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import {
  STATUSES,
  STATUS_LABEL,
  TYPES,
  formatDate,
  primary,
  secondary,
  typeOf,
  type Submission,
} from "@/lib/admin-data";
import StatusPill from "../StatusPill";
import { can } from "@/lib/admin-data";

type Search = { type?: string; q?: string; status?: string; sort?: string };

const SEARCHABLE = ["name", "contact", "email", "lga", "build", "why", "notes"];

export default async function Inbox({ searchParams }: { searchParams: Promise<Search> }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const t = typeOf(sp.type);
  const status = STATUSES.find((s) => s === sp.status);
  const oldest = sp.sort === "oldest";
  const q = (sp.q ?? "").replace(/[%,()*\\"]/g, " ").trim().slice(0, 80);

  let query = getSupabase().from("submissions").select("*").eq("type", t.key);
  if (status) query = query.eq("status", status);
  if (q) query = query.or(SEARCHABLE.map((c) => `${c}.ilike."%${q}%"`).join(","));
  const { data, error } = await query.order("created_at", { ascending: oldest }).limit(500);
  if (error) console.error("[commons:admin]", error.message);
  const rows = (data ?? []) as Submission[];

  const href = (next: Partial<Search>) => {
    const merged: Search = { type: t.key, q: sp.q, status, sort: sp.sort, ...next };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    return `/admin/inbox?${p}`;
  };

  const chip = (on: boolean) =>
    `rounded-full px-4 py-1.5 text-sm transition-colors ${on ? "bg-earth text-sand" : "text-earth/60 ring-1 ring-earth/15 hover:text-earth"}`;

  return (
    <>
      <p className="eyebrow text-clay">Inbox</p>
      <h1 className="mt-3 font-serif text-5xl">{t.label}</h1>

      {/* type tabs */}
      <nav className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-b border-earth/10">
        {TYPES.map((x) => (
          <Link
            key={x.key}
            href={`/admin/inbox?type=${x.key}`}
            className={`-mb-px border-b-2 pb-3 text-sm transition-colors ${x.key === t.key ? "border-clay text-earth" : "border-transparent text-earth/50 hover:text-earth"}`}
          >
            {x.label}
          </Link>
        ))}
      </nav>

      {/* filters */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link href={href({ status: undefined })} className={chip(!status)}>
            All
          </Link>
          {STATUSES.map((s) => (
            <Link key={s} href={href({ status: s })} className={chip(status === s)}>
              {STATUS_LABEL[s]}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <form action="/admin/inbox" className="flex-1 lg:flex-none">
            <input type="hidden" name="type" value={t.key} />
            {status && <input type="hidden" name="status" value={status} />}
            {sp.sort && <input type="hidden" name="sort" value={sp.sort} />}
            <input
              name="q"
              defaultValue={sp.q}
              placeholder="Search…"
              className="w-full rounded-full bg-white/70 px-5 py-2 text-sm outline-none ring-1 ring-earth/15 focus:ring-clay lg:w-64"
            />
          </form>
          <Link
            href={href({ sort: oldest ? undefined : "oldest" })}
            className="text-sm text-earth/60 hover:text-clay"
          >
            {oldest ? "Oldest first ↑" : "Newest first ↓"}
          </Link>
          {can(admin.role, "export") && (
            <a
              href={`/admin/export?type=${t.key}`}
              className="rounded-full bg-earth px-4 py-2 text-sm text-sand transition-colors hover:bg-clay"
            >
              Export CSV
            </a>
          )}
        </div>
      </div>

      {/* rows */}
      <p className="mt-8 text-sm text-earth/50">
        {rows.length} {rows.length === 1 ? "submission" : "submissions"}
        {q && ` matching “${q}”`}
      </p>
      <div className="mt-3 border-t border-earth/10">
        {rows.length === 0 && <p className="py-16 text-center text-earth/50">Nothing here yet.</p>}
        {rows.map((r) => (
          <Link
            key={r.id}
            href={`/admin/s/${r.id}`}
            className="grid gap-2 border-b border-earth/10 px-2 py-5 transition-colors hover:bg-white/60 md:grid-cols-[1.2fr_2fr_auto_10rem] md:items-center md:gap-6 md:px-4"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{primary(r)}</p>
              {secondary(r) && <p className="truncate text-sm text-earth/55">{secondary(r)}</p>}
            </div>
            <p className="line-clamp-2 text-sm text-earth/70">{r.build ?? r.why ?? ""}</p>
            <StatusPill status={r.status} />
            <p className="text-sm text-earth/50 md:text-right">{formatDate(r.created_at)}</p>
          </Link>
        ))}
      </div>
    </>
  );
}