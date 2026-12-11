"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase";
import { adminFor, logActivity } from "@/lib/admin-auth";
import { STATUSES, isUuid, type Status } from "@/lib/admin-data";

export type Result = { ok: boolean };

export async function setStatus(form: FormData): Promise<Result> {
  const admin = await adminFor("decide");
  if (!admin) return { ok: false };
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "") as Status;
  if (!isUuid(id) || !STATUSES.includes(status)) return { ok: false };

  const { error } = await getSupabase()
    .from("submissions")
    .update({ status, updated_at: new Date().toISOString(), updated_by: admin.email })
    .eq("id", id);
  if (error) {
    console.error("[commons:admin]", error.message);
    return { ok: false };
  }
  await logActivity(admin.email, "set_status", { type: "submission", id }, status);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function saveNotes(form: FormData): Promise<Result> {
  const admin = await adminFor("notes");
  if (!admin) return { ok: false };
  const id = String(form.get("id") ?? "");
  const notes = String(form.get("notes") ?? "").trim().slice(0, 5000);
  if (!isUuid(id)) return { ok: false };

  const { error } = await getSupabase()
    .from("submissions")
    .update({ notes: notes || null, updated_at: new Date().toISOString(), updated_by: admin.email })
    .eq("id", id);
  if (error) {
    console.error("[commons:admin]", error.message);
    return { ok: false };
  }
  await logActivity(admin.email, "saved_notes", { type: "submission", id });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteSubmission(form: FormData): Promise<Result> {
  const admin = await adminFor("delete");
  if (!admin) return { ok: false };
  const id = String(form.get("id") ?? "");
  if (!isUuid(id)) return { ok: false };

  // Keep a readable record of what was deleted
  const { data: row } = await getSupabase().from("submissions").select("type, name, email").eq("id", id).maybeSingle();

  const { error } = await getSupabase().from("submissions").delete().eq("id", id);
  if (error) {
    console.error("[commons:admin]", error.message);
    return { ok: false };
  }
  await logActivity(admin.email, "deleted", { type: "submission", id }, row ? `${row.type}: ${row.name ?? row.email ?? "—"}` : undefined);
  revalidatePath("/admin", "layout");
  return { ok: true };
}