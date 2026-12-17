import Link from "next/link";
import { Suspense } from "react";
import { AuthLinks } from "@/components/AuthLinks"

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between border-b-2 border-(--foreground) px-12 py-8">
      <Link href="/">One Piece</Link>
      <div className="flex gap-6">
        <Link href="/encyclopedie">Encyclopédie</Link>
        <Link href="/tierlists">Tier lists</Link>
        <Link href="/jeux">Jeux</Link>
        <Link href="/debats">Débats</Link>
        <Suspense fallback={<span className="w-40" aria-hidden />}>
          <AuthLinks />
        </Suspense>
      </div>
    </nav>
  );
}