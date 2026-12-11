// Server-only. Never import this into a "use client" component.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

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
    return adminEmails().includes(email.toLowerCase()) ? email : null;
  } catch {
    return null;
  }
}

/* Call at the top of every admin page and admin action. */
export async function requireAdmin() {
  const jar = await cookies();
  const email = await readSession(jar.get(ADMIN_COOKIE)?.value);
  if (!email) redirect("/admin/login");
  return email;
}