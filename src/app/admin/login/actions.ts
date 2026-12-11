"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, adminEmails, createSessionToken, logActivity } from "@/lib/admin-auth";

export type LoginState = { error: string } | null;

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const fail = { error: "Those details don't match an admin account." };

  // Same message whether the email is unknown, suspended, or the password is wrong.
  if (!email || !password) return fail;
  const { data: member } = await getSupabase()
    .from("admin_users")
    .select("active")
    .eq("email", email)
    .maybeSingle();
  if (!adminEmails().includes(email) && !member?.active) return fail;

  // Its own client: after sign-in a client acts as that user, so it must not run other queries
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) return fail;

  await getSupabase().from("admin_users").update({ last_login_at: new Date().toISOString() }).eq("email", email);
  await logActivity(email, "signed_in");

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, await createSessionToken(email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: ADMIN_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  const jar = await cookies();
  jar.delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}