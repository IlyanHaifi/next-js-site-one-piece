import Link from "next/link";

// Les rubriques du site
const RUBRIQUES = [
  {
    href: "/encyclopedie/personnages",
    titre: "Personnages",
    texte: "Toutes les fiches, avec leurs primes, une recherche et des filtres par camp.",
  },
  {
    href: "/jeux",
    titre: "Jeux",
    texte: "Teste tes connaissances sur l'univers de One Piece.",
  },
  {
    href: "/debats",
    titre: "Débats",
    texte: "Partage tes théories avec les autres membres.",
  },
];

export default function Accueil() {
  return (
    <main className="flex-1">
      {/* Bandeau principal */}
      <section className="bg-[#0B1A2E] text-background">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <h1 className="mt-4 text-5xl font-black sm:text-7xl text-red-400">Grand Line Compendium</h1>
          <p className="mt-6 max-w-xl text-lg text-background/75">
            Personnages, primes, équipages : tout l’univers de One Piece au même endroit.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/encyclopedie/personnages"
              className="rounded-lg bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-500"
            >
              Voir les personnages
            </Link>
            <Link
              href="/inscription"
              className="rounded-lg border-2 border-background px-6 py-3 font-bold hover:bg-background hover:text-[#0B1A2E]"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </section>

      {/* Les rubriques */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-3xl font-black">Explorer</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {RUBRIQUES.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="rounded-2xl border-2 border-foreground p-6 hover:bg-foreground hover:text-background"
            >
              <h3 className="text-2xl font-bold">{r.titre}</h3>
              <p className="mt-2 opacity-80">{r.texte}</p>
              <p className="mt-4 font-bold">Y aller →</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}