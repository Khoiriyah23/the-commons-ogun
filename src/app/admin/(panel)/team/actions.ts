"use server";

import { revalidatePath } from "next/cache";
import { adminEmails, adminFor, logActivity } from "@/lib/admin-auth";
import { MAX_SUPERADMINS, ROLES, ROLE_LABEL, isUuid, type Role } from "@/lib/admin-data";
import { getSupabase } from "@/lib/supabase";

export type TeamResult = { ok: boolean; message: string; tempPassword?: string };
type Member = { id: string; email: string; name: string | null; role: Role; active: boolean };

const fail = (message: string): TeamResult => ({ ok: false, message });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function done(message: string, extra?: Partial<TeamResult>): TeamResult {
  revalidatePath("/admin/team");
  return { ok: true, message, ...extra };
}

/* 12 random characters without look-alikes (0/O, 1/l/I), grouped so it's easy to read out: Abcd-efgh-jkmn */
function tempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const s = Array.from(bytes, (b) => chars[b % chars.length]).join("");
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

async function loadMember(id: string): Promise<Member | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await getSupabase()
    .from("admin_users")
    .select("id, email, name, role, active")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Member | null) ?? null;
}

async function activeSuperadmins(excludeId?: string) {
  let q = getSupabase()
    .from("admin_users")
    .select("id", { count: "exact", head: true })
    .eq("role", "superadmin")
    .eq("active", true);
  if (excludeId) q = q.neq("id", excludeId);
  const { count, error } = await q;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

async function findLoginId(email: string) {
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await getSupabase().auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(error.message);
    const hit = data.users.find((u) => u.email?.toLowerCase() === email);
    if (hit) return hit.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

/* Create their Supabase login, or set a new password if the login already exists */
async function setLogin(email: string, password: string) {
  const { error } = await getSupabase().auth.admin.createUser({ email, password, email_confirm: true });
  if (!error) return;
  if (!/already|registered|exists/i.test(error.message)) throw new Error(error.message);
  const id = await findLoginId(email);
  if (!id) throw new Error("Login exists but could not be found");
  const { error: e2 } = await getSupabase().auth.admin.updateUserById(id, { password });
  if (e2) throw new Error(e2.message);
}

export async function addMember(input: { email: string; name: string; role: string }): Promise<TeamResult> {
  const me = await adminFor("team");
  if (!me) return fail("Not allowed");
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim().slice(0, 80) || null;
  const role = input.role as Role;
  if (!EMAIL.test(email)) return fail("Enter a valid email");
  if (!ROLES.includes(role)) return fail("Pick a role");
  try {
    const { data: existing } = await getSupabase().from("admin_users").select("id").eq("email", email).maybeSingle();
    if (existing) return fail("They're already on the team");
    if (role === "superadmin" && (await activeSuperadmins()) >= MAX_SUPERADMINS)
      return fail(`There can be at most ${MAX_SUPERADMINS} super admins`);
    const password = tempPassword();
    await setLogin(email, password);
    const { data, error } = await getSupabase()
      .from("admin_users")
      .insert({ email, name, role, active: true, must_change_password: true, created_by: me.email })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    await logActivity(me.email, "added_member", { type: "admin_user", id: data.id }, `${email} as ${ROLE_LABEL[role]}`);
    return done(`${email} added`, { tempPassword: password });
  } catch (e) {
    console.error("[commons:team]", e);
    return fail("Couldn't add them. Try again.");
  }
}

export async function changeRole(id: string, role: string): Promise<TeamResult> {
  const me = await adminFor("team");
  if (!me) return fail("Not allowed");
  const next = role as Role;
  if (!ROLES.includes(next)) return fail("Pick a role");
  try {
    const m = await loadMember(id);
    if (!m) return fail("Member not found");
    if (m.email === me.email) return fail("You can't change your own role");
    if (m.role === next) return { ok: true, message: "No change" };
    if (m.active && m.role === "superadmin" && (await activeSuperadmins(m.id)) < 1)
      return fail("Keep at least one super admin");
    if (m.active && next === "superadmin" && (await activeSuperadmins()) >= MAX_SUPERADMINS)
      return fail(`There can be at most ${MAX_SUPERADMINS} super admins`);
    const { error } = await getSupabase().from("admin_users").update({ role: next }).eq("id", m.id);
    if (error) throw new Error(error.message);
    await logActivity(me.email, "changed_role", { type: "admin_user", id: m.id }, `${m.email}: ${ROLE_LABEL[m.role]} → ${ROLE_LABEL[next]}`);
    return done(`${m.name ?? m.email} is now ${ROLE_LABEL[next]}`);
  } catch (e) {
    console.error("[commons:team]", e);
    return fail("Couldn't change the role. Try again.");
  }
}

export async function setActive(id: string, active: boolean): Promise<TeamResult> {
  const me = await adminFor("team");
  if (!me) return fail("Not allowed");
  try {
    const m = await loadMember(id);
    if (!m) return fail("Member not found");
    if (m.email === me.email) return fail("You can't suspend yourself");
    if (m.active === active) return { ok: true, message: "No change" };
    if (!active && adminEmails().includes(m.email)) return fail("Owners can't be suspended here");
    if (!active && m.role === "superadmin" && (await activeSuperadmins(m.id)) < 1)
      return fail("Keep at least one super admin");
    if (active && m.role === "superadmin" && (await activeSuperadmins()) >= MAX_SUPERADMINS)
      return fail(`There can be at most ${MAX_SUPERADMINS} super admins`);
    const { error } = await getSupabase().from("admin_users").update({ active }).eq("id", m.id);
    if (error) throw new Error(error.message);
    await logActivity(me.email, active ? "reactivated" : "suspended", { type: "admin_user", id: m.id }, m.email);
    return done(`${m.name ?? m.email} ${active ? "reactivated" : "suspended"}`);
  } catch (e) {
    console.error("[commons:team]", e);
    return fail("Couldn't update them. Try again.");
  }
}

export async function resetPassword(id: string): Promise<TeamResult> {
  const me = await adminFor("team");
  if (!me) return fail("Not allowed");
  try {
    const m = await loadMember(id);
    if (!m) return fail("Member not found");
    if (m.email === me.email) return fail("Change your own password under Account");
    const password = tempPassword();
    await setLogin(m.email, password);
    const { error } = await getSupabase().from("admin_users").update({ must_change_password: true }).eq("id", m.id);
    if (error) throw new Error(error.message);
    await logActivity(me.email, "reset_password", { type: "admin_user", id: m.id }, m.email);
    return done(`New temporary password for ${m.email}`, { tempPassword: password });
  } catch (e) {
    console.error("[commons:team]", e);
    return fail("Couldn't reset the password. Try again.");
  }
}

export async function removeMember(id: string): Promise<TeamResult> {
  const me = await adminFor("team");
  if (!me) return fail("Not allowed");
  try {
    const m = await loadMember(id);
    if (!m) return fail("Member not found");
    if (m.email === me.email) return fail("You can't remove yourself");
    if (adminEmails().includes(m.email)) return fail("Owners can't be removed here");
    if (m.active && m.role === "superadmin" && (await activeSuperadmins(m.id)) < 1)
      return fail("Keep at least one super admin");
    const { error } = await getSupabase().from("admin_users").delete().eq("id", m.id);
    if (error) throw new Error(error.message);
    await logActivity(me.email, "removed_member", { type: "admin_user", id: m.id }, m.email);
    return done(`${m.name ?? m.email} removed`);
  } catch (e) {
    console.error("[commons:team]", e);
    return fail("Couldn't remove them. Try again.");
  }
}