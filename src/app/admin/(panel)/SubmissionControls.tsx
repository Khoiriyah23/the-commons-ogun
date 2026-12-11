"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { STATUSES, STATUS_LABEL, type Status } from "@/lib/admin-data";
import { deleteSubmission, saveNotes, setStatus } from "./actions";
import { useToast } from "./Toaster";

const EASE = [0.22, 1, 0.36, 1] as const;

function formData(entries: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.set(k, v);
  return f;
}

export default function SubmissionControls({
  id,
  type,
  name,
  status,
  notes,
  updated,
  reply,
  updatedBy,
  canDecide,
  canNotes,
  canDelete,
}: {
  id: string;
  type: string;
  name: string;
  status: Status;
  notes: string;
  updated: string;
  reply: string | null;
  updatedBy: string | null;
  canDecide: boolean;
  canNotes: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [current, setCurrent] = useState<Status>(status);
  const [draft, setDraft] = useState(notes);
  const [saved, setSaved] = useState(notes);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<"status" | "notes" | "delete" | null>(null);
  const [pending, start] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setCurrent(status), [status]);

  // Delete dialog: focus Cancel, close on Esc
  useEffect(() => {
    if (!confirming) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !pending && setConfirming(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirming, pending]);

  const changeStatus = (s: Status) => {
    if (s === current || pending) return;
    const prev = current;
    setCurrent(s);
    setBusy("status");
    start(async () => {
      const r = await setStatus(formData({ id, status: s }));
      setBusy(null);
      if (r.ok) toast.show(`Marked as ${STATUS_LABEL[s]}`);
      else {
        setCurrent(prev);
        toast.show("Couldn't update the status. Please try again.", "error");
      }
    });
  };

  const saveNote = () => {
    setBusy("notes");
    start(async () => {
      const r = await saveNotes(formData({ id, notes: draft }));
      setBusy(null);
      if (r.ok) {
        setSaved(draft.trim());
        setDraft(draft.trim());
        toast.show("Notes saved");
      } else toast.show("Couldn't save the notes. Please try again.", "error");
    });
  };

  const remove = () => {
    setBusy("delete");
    start(async () => {
      const r = await deleteSubmission(formData({ id }));
      setBusy(null);
      if (r.ok) {
        setConfirming(false);
        toast.show("Submission deleted");
        router.push(`/admin/inbox?type=${type}`);
      } else toast.show("Couldn't delete it. Please try again.", "error");
    });
  };

  const dirty = draft.trim() !== saved.trim();

  return (
    <div className="space-y-10">
      {reply && (
        <a
          href={reply}
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-earth py-3.5 text-sm text-sand transition-colors hover:bg-clay"
        >
          {reply.startsWith("mailto:") ? "Reply by email" : "Reply on WhatsApp"} ↗
        </a>
      )}

      <section>
        <p className="eyebrow text-earth/45">Status</p>
        {!canDecide && <p className="mt-2 text-xs text-earth/50">Your role can view submissions but not change them.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => changeStatus(s)}
              disabled={pending || !canDecide}
              aria-pressed={current === s}
              className={`rounded-full px-4 py-2 text-sm transition-colors disabled:cursor-wait ${current === s ? "bg-earth text-sand" : "ring-1 ring-earth/15 hover:text-clay hover:ring-clay"}`}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </section>

      <section>
        <label className="eyebrow block text-earth/45" htmlFor="notes">
          Private notes
        </label>
        <textarea
          id="notes"
          rows={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          readOnly={!canNotes}
          placeholder="Only admins see this."
          className="mt-3 w-full rounded-2xl bg-white/70 p-4 text-base outline-none ring-1 ring-earth/15 focus:ring-clay"
        />
        <div className="mt-3 flex items-center justify-between gap-4">
          <span className="text-xs text-earth/45">
            {dirty ? "Unsaved changes" : `Last updated ${updated}${updatedBy ? ` by ${updatedBy}` : ""}`}
          </span>
          <button
            type="button"
            onClick={saveNote}
            disabled={!dirty || pending || !canNotes}
            className="rounded-full bg-earth px-5 py-2 text-sm text-sand transition-colors hover:bg-clay disabled:bg-earth/20 disabled:text-earth/40"
          >
            {busy === "notes" ? "Saving…" : "Save notes"}
          </button>
        </div>
      </section>

      {canDelete && (
        <section className="border-t border-earth/10 pt-6">
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="text-sm text-earth/50 underline-offset-4 transition-colors hover:text-clay hover:underline"
          >
            Delete submission
          </button>
        </section>
      )}

      <AnimatePresence>
        {confirming && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-earth/60 p-6 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => !pending && setConfirming(false)}
          >
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-title"
              aria-describedby="delete-desc"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="w-full max-w-md rounded-3xl bg-sand p-8 text-earth shadow-2xl"
            >
              <span className="grid size-12 place-items-center rounded-full bg-clay/15 text-clay">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
                  <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h2 id="delete-title" className="mt-6 font-serif text-3xl">
                Delete this submission?
              </h2>
              <p id="delete-desc" className="mt-3 leading-relaxed text-earth/70">
                <span className="font-medium text-earth [overflow-wrap:anywhere]">{name}</span> will be removed for
                good. This can&apos;t be undone.
              </p>
              <div className="mt-8 flex justify-end gap-3">
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={pending}
                  className="rounded-full px-5 py-2.5 text-sm ring-1 ring-earth/15 transition-colors hover:ring-earth/40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={remove}
                  disabled={pending}
                  className="rounded-full bg-clay px-5 py-2.5 text-sm text-sand transition-opacity disabled:opacity-60"
                >
                  {busy === "delete" ? "Deleting…" : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}