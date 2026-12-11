import { adminEmails, requireAdmin } from "@/lib/admin-auth";
import { MAX_SUPERADMINS, ROLES, formatDate, type Role } from "@/lib/admin-data";
import { getSupabase } from "@/lib/supabase";
import TeamManager, { type TeamMember } from "./TeamManager";

const ACTION_LABEL: Record<string, string> = {
  signed_in: "signed in",
  changed_password: "changed their password",
  set_status: "changed a status",
  saved_notes: "saved notes",
  deleted: "deleted a submission",
  exported: "exported a CSV",
  added_member: "added a team member",
  changed_role: "changed a role",
  suspended: "suspended a team member",
  reactivated: "reactivated a team member",
  reset_password: "reset a password",
  removed_member: "removed a team member",
};

export default async function TeamPage() {
  const me = await requireAdmin({ need: "team" });
  const owners = adminEmails();

  const [team, log] = await Promise.all([
    getSupabase().from("admin_users").select("id, email, name, role, active, must_change_password, last_login_at"),
    getSupabase()
      .from("admin_activity")
      .select("id, actor, action, detail, created_at")
      .order("created_at", { ascending: false })
      .limit(40),
  ]);
  if (team.error) console.error("[commons:team]", team.error.message);
  if (log.error) console.error("[commons:team] activity", log.error.message);

  const members: TeamMember[] = (team.data ?? [])
    .map((m) => ({
      id: m.id,
      email: m.email,
      name: m.name,
      role: m.role as Role,
      active: m.active,
      mustChange: m.must_change_password,
      lastLogin: m.last_login_at ? formatDate(m.last_login_at) : null,
      owner: owners.includes(m.email),
      me: m.email === me.email,
    }))
    .sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role) || a.email.localeCompare(b.email));

  const names = new Map(members.map((m) => [m.email, m.name ?? m.email]));
  const activeCount = members.filter((m) => m.active).length;

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-clay">Team</p>
          <h1 className="mt-3 font-serif text-5xl">Who can sign in</h1>
        </div>
        <p className="text-sm text-earth/60">
          {activeCount} active · at most {MAX_SUPERADMINS} super admins
        </p>
      </div>

      <div className="mt-10">
        <TeamManager members={members} />
      </div>

      <section className="mt-16">
        <p className="eyebrow text-clay">Activity</p>
        <h2 className="mt-3 font-serif text-3xl">Recent actions</h2>
        {log.data?.length ? (
          <ol className="mt-6 divide-y divide-earth/10 rounded-3xl border border-earth/10 bg-white/40">
            {log.data.map((a) => (
              <li
                key={a.id}
                className="flex flex-col gap-1 px-5 py-3 text-sm md:flex-row md:items-baseline md:justify-between md:px-6"
              >
                <span>
                  <strong className="font-medium">{names.get(a.actor) ?? a.actor}</strong>{" "}
                  <span className="text-earth/70">{ACTION_LABEL[a.action] ?? a.action.replace(/_/g, " ")}</span>
                  {a.detail && <span className="text-earth/50"> · {a.detail}</span>}
                </span>
                <time className="shrink-0 text-xs text-earth/50">{formatDate(a.created_at)}</time>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-6 text-sm text-earth/60">No activity yet.</p>
        )}
      </section>
    </div>
  );
}