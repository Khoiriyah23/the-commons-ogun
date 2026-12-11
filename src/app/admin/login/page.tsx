import Image from "next/image";
import LoginForm from "./LoginForm";

export default function AdminLogin() {
  return (
    <main className="grid min-h-svh place-items-center bg-earth px-6 text-sand">
      <div className="w-full max-w-sm">
        <Image src="/mark-light.png" alt="" width={48} height={48} className="size-12" />
        <p className="eyebrow mt-8 text-clay">The Commons · Admin</p>
        <h1 className="mt-3 font-serif text-5xl">Sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}