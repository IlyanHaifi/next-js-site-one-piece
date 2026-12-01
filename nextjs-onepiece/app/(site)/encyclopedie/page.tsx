import Link from "next/link";

const categories = [
  { href: "/encyclopedie/personnages", titre: "Personnages", description: "Pirates, Marines, révolutionnaires…" },
  { href: "/encyclopedie/fruits-du-demon", titre: "Fruits du démon", description: "Paramecia, Zoan, Logia" },
  { href: "/encyclopedie/equipages", titre: "Équipages", description: "Les équipages et leurs membres" },
];

export default function EncyclopediePage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">Encyclopédie</h1>
      <p className="mt-2 text-gray-600">Tout l’univers de One Piece, classé par catégorie.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-lg border p-4 hover:shadow-md"
          >
            <h2 className="text-xl font-semibold">{c.titre}</h2>
            <p className="mt-1 text-sm text-gray-600">{c.description}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}