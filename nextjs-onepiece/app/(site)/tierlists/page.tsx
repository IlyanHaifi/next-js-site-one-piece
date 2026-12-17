import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getTierLists, nomAuteur } from "@/lib/tierlists";
import { getPersonnagesParIds } from "@/lib/onepiece";
import { COULEURS_RANGS } from "@/lib/rangs";

export const metadata: Metadata = {
  title: "Tier lists",
  description: "Les tier lists des personnages de One Piece, créées par la communauté.",
};

export default function TierListsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Tier lists</h1>
          <p className="mt-1 opacity-75">Qui sont les plus forts ? Les classements de la communauté.</p>
        </div>
        <Link
          href="/tierlists/nouvelle"
          className="rounded-lg bg-foreground px-5 py-3 font-bold text-background transition hover:opacity-85"
        >
          + Créer ma tier list
        </Link>
      </div>

      <Suspense fallback={<p className="mt-8">Chargement…</p>}>
        <ListeTierLists />
      </Suspense>
    </main>
  );
}

async function ListeTierLists() {
  await connection(); // lire la base à chaque visite (sinon Next figerait la liste au moment du build)
  const tierLists = await getTierLists();

  if (tierLists.length === 0) {
    return <p className="mt-8">Aucune tier list pour l’instant. Sois le premier à en publier une !</p>;
  }

  // Tous les personnages de toutes les listes, retrouvés d'un coup dans le cache
  const ids = tierLists.flatMap((t) => t.classements.map((c) => c.personnageId));
  const personnages = await getPersonnagesParIds(ids);

  return (
    <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {tierLists.map((t) => {
        const apercu = t.classements.slice(0, 6); // les 6 mieux classés
        return (
          <li key={t.id}>
            <Link
              href={`/tierlists/${t.id}`}
              className="block h-full rounded-2xl border-2 border-foreground p-5 transition hover:-translate-y-1 hover:shadow-[4px_4px_0_0_var(--foreground)]"
            >
              <h2 className="text-xl font-bold">{t.titre}</h2>
              <p className="mt-1 text-sm opacity-70">
                par {nomAuteur(t.auteur)} · {t.classements.length} personnage
                {t.classements.length > 1 ? "s" : ""}
              </p>

              <div className="mt-4 flex gap-1">
                {apercu.map((c) => {
                  const perso = personnages.get(c.personnageId);
                  return (
                    <div key={c.personnageId} className="relative w-1/6">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={perso?.image_url ?? ""}
                        alt={perso?.name?.en ?? ""}
                        className="aspect-square w-full rounded object-cover object-top"
                      />
                      <span
                        className={`absolute bottom-0 right-0 rounded-tl px-1 text-[10px] font-black ${COULEURS_RANGS[c.rang]}`}
                      >
                        {c.rang}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}