"use server";

import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { getAdmin, logActivity } from "@/lib/admin-auth";

export type PasswordState = { error?: string; ok?: boolean } | null;

export async function changePassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");

  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (next.length < 10) return { error: "Use at least 10 characters." };
  if (next !== confirm) return { error: "The new passwords don't match." };
  if (next === current) return { error: "Choose a password different from the current one." };

  // Check the current password with its own client (it becomes that user afterwards)
  const { data, error } = await getSupabase().auth.signInWithPassword({ email: admin.email, password: current });
  if (error || !data.user) return { error: "Your current password is not correct." };

  const { error: updateError } = await getSupabase().auth.admin.updateUserById(data.user.id, { password: next });
  if (updateError) {
    console.error("[commons:admin]", updateError.message);
    return { error: "Couldn't change the password. Please try again." };
  }

  await getSupabase().from("admin_users").update({ must_change_password: false }).eq("email", admin.email);
  await logActivity(admin.email, "changed_password");

  if (admin.mustChange) redirect("/admin");
  return { ok: true };
}