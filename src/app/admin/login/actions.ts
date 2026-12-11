"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, adminEmails, createSessionToken } from "@/lib/admin-auth";

export type LoginState = { error: string } | null;

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const fail = { error: "Those details don't match an admin account." };

  // Same message whether the email is unknown or the password is wrong.
  if (!email || !password || !adminEmails().includes(email)) return fail;

  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) return fail;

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