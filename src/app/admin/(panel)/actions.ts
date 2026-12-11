"use server";

import { revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { STATUSES, isUuid, type Status } from "@/lib/admin-data";

export type Result = { ok: boolean };

export async function setStatus(form: FormData): Promise<Result> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "") as Status;
  if (!isUuid(id) || !STATUSES.includes(status)) return { ok: false };

  const { error } = await getSupabase()
    .from("submissions")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) {
    console.error("[commons:admin]", error.message);
    return { ok: false };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function saveNotes(form: FormData): Promise<Result> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const notes = String(form.get("notes") ?? "").trim().slice(0, 5000);
  if (!isUuid(id)) return { ok: false };

  const { error } = await getSupabase()
    .from("submissions")
    .update({ notes: notes || null, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) {
    console.error("[commons:admin]", error.message);
    return { ok: false };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteSubmission(form: FormData): Promise<Result> {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (!isUuid(id)) return { ok: false };

  const { error } = await getSupabase().from("submissions").delete().eq("id", id);
  if (error) {
    console.error("[commons:admin]", error.message);
    return { ok: false };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}