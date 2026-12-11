"use client";

import { useState, useTransition } from "react";
import { ROLES, ROLE_LABEL, ROLE_NOTE, type Role } from "@/lib/admin-data";
import { useToast } from "../Toaster";
import { addMember, changeRole, removeMember, resetPassword, setActive, type TeamResult } from "./actions";

export type TeamMember = {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  active: boolean;
  mustChange: boolean;
  lastLogin: string | null;
  owner: boolean;
  me: boolean;
};

const field =
  "w-full rounded-full border border-earth/15 bg-transparent px-4 py-2.5 text-sm outline-none transition-colors focus:border-clay";
const ghost =
  "rounded-full border border-earth/15 px-4 py-2 text-sm transition-colors hover:border-clay hover:text-clay disabled:opacity-40";

function Badge({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "clay" | "muted" }) {
  const cls =
    tone === "clay" ? "bg-clay/15 text-clay" : tone === "muted" ? "bg-earth/10 text-earth/60" : "border border-earth/15 text-earth/70";
  return <span className={`rounded-full px-2.5 py-0.5 text-[11px] uppercase tracking-[0.12em] ${cls}`}>{children}</span>;
}

export default function TeamManager({ members }: { members: TeamMember[] }) {
  const { show } = useToast();
  const [pending, start] = useTransition();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ email: "", name: "", role: "editor" as Role });
  const [reveal, setReveal] = useState<{ email: string; password: string } | null>(null);
  const [removing, setRemoving] = useState<TeamMember | null>(null);

  function run(task: () => Promise<TeamResult>, email?: string, onOk?: () => void) {
    start(async () => {
      const r = await task();
      show(r.message, r.ok ? "success" : "error");
      if (!r.ok) return;
      if (r.tempPassword && email) setReveal({ email, password: r.tempPassword });
      onOk?.();
    });
  }

  async function copy() {
    if (!reveal) return;
    const text = `Your sign-in for The Commons admin\nhttps://thecommons.vip/admin\nEmail: ${reveal.email}\nTemporary password: ${reveal.password}\nYou'll choose your own password straight after signing in.`;
    try {
      await navigator.clipboard.writeText(text);
      show("Copied. Paste it into a private message");
    } catch {
      show("Couldn't copy. Select the password and copy it by hand", "error");
    }
  }

  return (
    <div className="space-y-6">
      {reveal && (
        <div className="rounded-3xl border border-clay/30 bg-clay/5 p-6">
          <p className="eyebrow text-clay">Temporary password · shown once</p>
          <p className="mt-3 text-sm text-earth/70">
            Send this to <strong className="font-medium text-earth">{reveal.email}</strong> privately. They sign in at
            thecommons.vip/admin and choose their own password straight away.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <code className="select-all rounded-full bg-earth px-5 py-2 font-mono text-base tracking-wider text-sand">
              {reveal.password}
            </code>
            <button onClick={copy} className={ghost}>
              Copy message
            </button>
            <button onClick={() => setReveal(null)} className={ghost}>
              Done
            </button>
          </div>
        </div>
      )}

      {adding ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const email = form.email.trim().toLowerCase();
            run(() => addMember({ ...form, email }), email, () => {
              setForm({ email: "", name: "", role: "editor" });
              setAdding(false);
            });
          }}
          className="grid gap-4 rounded-3xl border border-earth/10 bg-white/40 p-6 md:grid-cols-[1fr_1fr_auto]"
        >
          <label className="block">
            <span className="eyebrow text-earth/60">Email</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={`${field} mt-2`}
              placeholder="name@example.com"
            />
          </label>
          <label className="block">
            <span className="eyebrow text-earth/60">Name (optional)</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={`${field} mt-2`}
              placeholder="Abiola"
            />
          </label>
          <label className="block">
            <span className="eyebrow text-earth/60">Role</span>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
              className={`${field} mt-2`}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-earth/60 md:col-span-2">{ROLE_NOTE[form.role]}</p>
          <div className="flex gap-3 md:justify-end">
            <button type="button" onClick={() => setAdding(false)} className={ghost}>
              Cancel
            </button>
            <button
              disabled={pending}
              className="rounded-full bg-clay px-5 py-2 text-sm text-sand transition-opacity disabled:opacity-50"
            >
              {pending ? "Adding…" : "Add to team"}
            </button>
          </div>
        </form>
      ) : (
        <button onClick={() => setAdding(true)} className="rounded-full bg-clay px-5 py-2.5 text-sm text-sand">
          + Add someone
        </button>
      )}

      <ul className="divide-y divide-earth/10 rounded-3xl border border-earth/10 bg-white/40">
        {members.map((m) => (
          <li key={m.id} className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:p-6">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{m.name ?? m.email}</span>
                {m.me && <Badge>You</Badge>}
                {m.owner && <Badge tone="clay">Owner</Badge>}
                {!m.active && <Badge tone="muted">Suspended</Badge>}
                {m.active && m.mustChange && <Badge>Awaiting first sign-in</Badge>}
              </div>
              {m.name && <p className="truncate text-sm text-earth/60">{m.email}</p>}
              <p className="mt-1 text-xs text-earth/50">
                {m.lastLogin ? `Last signed in ${m.lastLogin}` : "Never signed in"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={m.role}
                disabled={m.me || pending}
                onChange={(e) => run(() => changeRole(m.id, e.target.value))}
                aria-label={`Role for ${m.email}`}
                title={m.me ? "You can't change your own role" : undefined}
                className="rounded-full border border-earth/15 bg-transparent px-4 py-2 text-sm outline-none focus:border-clay disabled:opacity-50"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </option>
                ))}
              </select>
              {!m.me && (
                <>
                  <button disabled={pending} onClick={() => run(() => resetPassword(m.id), m.email)} className={ghost}>
                    Reset password
                  </button>
                  {!m.owner && (
                    <>
                      <button disabled={pending} onClick={() => run(() => setActive(m.id, !m.active))} className={ghost}>
                        {m.active ? "Suspend" : "Reactivate"}
                      </button>
                      <button
                        disabled={pending}
                        onClick={() => setRemoving(m)}
                        className="rounded-full px-3 py-2 text-sm text-earth/50 transition-colors hover:text-clay disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      {removing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-earth/40 p-4" onClick={() => setRemoving(null)}>
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="remove-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-sand p-6 shadow-2xl"
          >
            <h2 id="remove-title" className="font-serif text-2xl">
              Remove {removing.name ?? removing.email}?
            </h2>
            <p className="mt-2 text-sm text-earth/70">
              They lose access to the admin panel straight away. Their past actions stay in the activity log, and you can
              add them again later.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button autoFocus onClick={() => setRemoving(null)} className={ghost}>
                Cancel
              </button>
              <button
                onClick={() => {
                  const target = removing;
                  setRemoving(null);
                  run(() => removeMember(target.id));
                }}
                className="rounded-full bg-clay px-5 py-2 text-sm text-sand"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}