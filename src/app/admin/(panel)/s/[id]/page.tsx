import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { contactHref, formatDate, isUuid, primary, typeOf, type Submission } from "@/lib/admin-data";
import StatusPill from "../../StatusPill";
import SubmissionControls from "../../SubmissionControls";
import { can } from "@/lib/admin-data";

export default async function SubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const { data } = await getSupabase().from("submissions").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const r = data as Submission;
  const t = typeOf(r.type);
  const title = primary(r);

  return (
    <>
      <Link href={`/admin/inbox?type=${t.key}`} className="text-sm text-earth/60 transition-colors hover:text-clay">
        ← {t.label}
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-full">
          <p className="eyebrow text-clay">{t.label}</p>
          {/* long titles (emails) get a smaller size and break after the @ */}
          <h1
            className={`mt-3 font-serif [overflow-wrap:anywhere] ${title.length > 22 ? "text-3xl md:text-4xl" : "text-5xl"}`}
          >
            {title.replace("@", "@\u200B")}
          </h1>
          <p className="mt-2 text-sm text-earth/55">Received {formatDate(r.created_at)}</p>
        </div>
        <StatusPill status={r.status} />
      </div>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
        {/* their answers: only as tall as the content */}
        <dl className="space-y-7 rounded-3xl bg-white/60 p-6 ring-1 ring-earth/10 md:p-8">
          {t.fields.map((f) => (
            <div key={f.key}>
              <dt className="eyebrow text-earth/45">{f.label}</dt>
              <dd className="mt-2 whitespace-pre-wrap text-lg leading-relaxed [overflow-wrap:anywhere]">
                {r[f.key] ?? "—"}
              </dd>
            </div>
          ))}
        </dl>

        <SubmissionControls
          id={r.id}
          type={t.key}
          name={title}
          status={r.status}
          notes={r.notes ?? ""}
          updated={formatDate(r.updated_at)}
          reply={contactHref(r.contact ?? r.email)}
          updatedBy={r.updated_by}
          canDecide={can(admin.role, "decide")}
          canNotes={can(admin.role, "notes")}
          canDelete={can(admin.role, "delete")}
        />
      </div>
    </>
  );
}