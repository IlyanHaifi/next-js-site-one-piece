import Link from "next/link";

export default function TierListIntrouvable() {
  return (
    <main className="mx-auto max-w-xl p-6 text-center">
      <h1 className="text-2xl font-bold">Tier list introuvable</h1>
      <p className="mt-2 opacity-75">Elle a peut-être été supprimée par son auteur.</p>
      <Link
        href="/tierlists"
        className="mt-6 inline-block rounded-lg bg-foreground px-4 py-2 font-semibold text-background hover:opacity-85"
      >
        Voir toutes les tier lists
      </Link>
    </main>
  );
}