import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { logout } from "../login/actions";
import Toaster from "./Toaster";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();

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
            <span className="hidden md:inline">{email}</span>
            <form action={logout}>
              <button className="rounded-full border border-sand/20 px-4 py-1.5 text-sand transition-colors hover:border-clay hover:text-clay">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10 md:px-12">
        <Toaster>{children}</Toaster>
      </main>
    </div>
  );
}