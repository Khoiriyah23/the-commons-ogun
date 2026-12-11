import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";

const TYPES = [
  { key: "guest", label: "Guests" },
  { key: "member", label: "Invitations" },
  { key: "recommend", label: "Recommendations" },
  { key: "newsletter", label: "Newsletter" },
];

export default async function AdminHome() {
  await requireAdmin();
  const { data, error } = await getSupabase().from("submissions").select("type, status");

  if (error || !data) {
    console.error("[commons:admin]", error?.message);
    return <p className="text-clay">Could not load submissions.</p>;
  }

  return (
    <>
      <p className="eyebrow text-clay">Overview</p>
      <h1 className="mt-3 font-serif text-5xl">Inbox</h1>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TYPES.map((t) => {
          const rows = data.filter((r) => r.type === t.key);
          const fresh = rows.filter((r) => r.status === "new").length;
          return (
            <Link
              key={t.key}
              href={`/admin/inbox?type=${t.key}`}
              className="group rounded-3xl bg-white/60 p-6 ring-1 ring-earth/10 transition-colors hover:ring-clay"
            >
              <p className="eyebrow text-earth/50">{t.label}</p>
              <p className="mt-4 font-serif text-5xl">{rows.length}</p>
              <p className="mt-2 flex items-center justify-between text-sm text-clay">
                {fresh} new
                <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
              </p>
            </Link>
          );
        })}
      </div>
    </>
  );
}