import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { ROLE_LABEL, can } from "@/lib/admin-data";
import { logout } from "../login/actions";
import Toaster from "./Toaster";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin({ allowPasswordChange: true });

  return (
    <div className="min-h-svh bg-sand text-earth">
      <header className="bg-earth text-sand">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 md:px-12">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src="/mark-light.png" alt="" width={32} height={32} className="size-8" />
            <span className="hidden font-serif text-lg tracking-[0.08em] sm:inline">THE COMMONS</span>
            <span className="eyebrow text-clay">Admin</span>
          </Link>
          <div className="flex items-center gap-4 text-sm text-sand/60">
            <Link href="/" className="transition-colors hover:text-clay">
              ← View site
            </Link>
            <span className="hidden md:inline">
              {admin.name ?? admin.email} · {ROLE_LABEL[admin.role]}
            </span>
            <form action={logout}>
              <button className="rounded-full border border-sand/20 px-4 py-1.5 text-sand transition-colors hover:border-clay hover:text-clay">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {!admin.mustChange && (
        <nav className="border-b border-earth/10">
          <div className="mx-auto flex max-w-7xl gap-6 px-6 text-sm md:px-12">
            <Link href="/admin" className="py-3 text-earth/60 transition-colors hover:text-earth">
              Overview
            </Link>
            <Link href="/admin/inbox" className="py-3 text-earth/60 transition-colors hover:text-earth">
              Inbox
            </Link>
            {can(admin.role, "team") && (
              <Link href="/admin/team" className="py-3 text-earth/60 transition-colors hover:text-earth">
                Team
              </Link>
            )}
            <Link href="/admin/account" className="py-3 text-earth/60 transition-colors hover:text-earth">
              Account
            </Link>
          </div>
        </nav>
      )}
      <main className="mx-auto max-w-7xl px-6 py-10 md:px-12">
        <Toaster>{children}</Toaster>
      </main>
    </div>
  );
}