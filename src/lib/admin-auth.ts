// Server-only. Never import this into a "use client" component.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getSupabase } from "@/lib/supabase";
import { can, type Permission, type Role } from "@/lib/admin-data";

export const ADMIN_COOKIE = "commons_admin";
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const enc = new TextEncoder();

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("Missing ADMIN_SESSION_SECRET");
  return s;
}

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function key() {
  return crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

function toB64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function createSessionToken(email: string) {
  const payload = toB64url(enc.encode(JSON.stringify({ email, exp: Date.now() + ADMIN_MAX_AGE * 1000 })));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await key(), enc.encode(payload)));
  return `${payload}.${toB64url(sig)}`;
}

/* Returns the admin's email if the cookie is valid, unexpired and still on the list. */
export async function readSession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(), fromB64url(sig), enc.encode(payload));
    if (!ok) return null;
    const { email, exp } = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    if (typeof email !== "string" || typeof exp !== "number" || exp < Date.now()) return null;
    return email.toLowerCase();
  } catch {
    return null;
  }
}

export type Admin = {
  id: string | null;
  email: string;
  name: string | null;
  role: Role;
  owner: boolean;
  mustChange: boolean;
};

/* Who is signed in: a valid cookie AND (an active team member OR an owner email). Checked on every request. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const jar = await cookies();
  const email = await readSession(jar.get(ADMIN_COOKIE)?.value);
  if (!email) return null;

  const owner = adminEmails().includes(email);
  const { data, error } = await getSupabase()
    .from("admin_users")
    .select("id, name, role, active, must_change_password")
    .eq("email", email)
    .maybeSingle();
  if (error) console.error("[commons:admin]", error.message);

  if (data?.active) {
    return { id: data.id, email, name: data.name, role: data.role as Role, owner, mustChange: data.must_change_password };
  }
  // Owner key: always a super admin, even if the team table is mis-set
  if (owner) return { id: data?.id ?? null, email, name: data?.name ?? null, role: "superadmin", owner, mustChange: false };
  return null;
});

/* Pages: send signed-out people to login, temporary passwords to Account, and the wrong role to Overview. */
export async function requireAdmin(opts: { need?: Permission; allowPasswordChange?: boolean } = {}) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (admin.mustChange && !opts.allowPasswordChange) redirect("/admin/account?first=1");
  if (opts.need && !can(admin.role, opts.need)) redirect("/admin");
  return admin;
}

/* Actions and downloads: same checks, but return null instead of redirecting. */
export async function adminFor(need?: Permission) {
  const admin = await getAdmin();
  if (!admin || admin.mustChange) return null;
  if (need && !can(admin.role, need)) return null;
  return admin;
}

export async function logActivity(
  actor: string,
  action: string,
  target?: { type: string; id: string },
  detail?: string,
) {
  const { error } = await getSupabase()
    .from("admin_activity")
    .insert({ actor, action, target_type: target?.type ?? null, target_id: target?.id ?? null, detail: detail ?? null });
  if (error) console.error("[commons:admin] activity", error.message);
}