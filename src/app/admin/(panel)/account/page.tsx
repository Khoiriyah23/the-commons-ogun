import { requireAdmin } from "@/lib/admin-auth";
import { ROLE_LABEL, ROLE_NOTE } from "@/lib/admin-data";
import PasswordForm from "./PasswordForm";

export default async function Account() {
  const admin = await requireAdmin({ allowPasswordChange: true });

  return (
    <div className="max-w-xl">
      <p className="eyebrow text-clay">Your account</p>
      <h1 className="mt-3 font-serif text-5xl">{admin.mustChange ? "Choose your password" : "Account"}</h1>

      {admin.mustChange && (
        <p className="mt-6 rounded-2xl bg-clay/10 p-4 text-sm leading-relaxed text-earth/80">
          You signed in with a temporary password. Choose your own to continue. Only you will know it.
        </p>
      )}

      <dl className="mt-8 grid gap-6 rounded-3xl bg-white/60 p-6 ring-1 ring-earth/10 sm:grid-cols-2 md:p-8">
        <div className="min-w-0">
          <dt className="eyebrow text-earth/45">Email</dt>
          <dd className="mt-2 [overflow-wrap:anywhere]">{admin.email}</dd>
        </div>
        <div>
          <dt className="eyebrow text-earth/45">Role</dt>
          <dd className="mt-2">{ROLE_LABEL[admin.role]}</dd>
          <dd className="mt-1 text-sm text-earth/55">{ROLE_NOTE[admin.role]}</dd>
        </div>
      </dl>

      <PasswordForm first={admin.mustChange} />
    </div>
  );
}