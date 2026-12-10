import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between border-b-2 border-(--foreground) px-12 py-8">
        <Link href="/">One Piece</Link>
        <div className="flex gap-6">
            <Link href="/encyclopedie">Encyclopédie</Link>
            <Link href="/jeux">Jeux</Link>
            <Link href="/debats">Debats</Link>
            <Link href="/inscription">Inscription</Link>
            <Link href="/connexion">Connexion</Link>
        </div>
    </nav>
  );
}