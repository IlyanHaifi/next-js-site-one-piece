import Link from "next/link";

export default function PersonnageIntrouvable() {
  return (
    <main className="mx-auto max-w-xl p-6 text-center">
      <p className="text-6xl" aria-hidden>
        🏴‍☠️
      </p>
      <h1 className="mt-4 text-2xl font-bold">Personnage introuvable</h1>
      <p className="mt-2 text-gray-600">
        Ce pirate a dû prendre la mer sans laisser d’adresse.
      </p>
      <Link
        href="/encyclopedie/personnages"
        className="mt-6 inline-block rounded-lg bg-black px-4 py-2 text-white hover:opacity-80"
      >
        Retour aux personnages
      </Link>
    </main>
  );
}