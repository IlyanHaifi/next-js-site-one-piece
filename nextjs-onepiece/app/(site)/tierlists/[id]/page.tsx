import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTierList, nomAuteur } from "@/lib/tierlists";
import { getPersonnagesParIds } from "@/lib/onepiece";
import { getCurrentUser } from "@/lib/session";
import { COULEURS_RANGS, RANGS } from "@/lib/rangs";
import { BoutonSupprimer } from "@/components/BoutonSupprimer";
import { supprimerTierList } from "../actions";

type Props = { params: Promise<{ id: string }> };

export default function TierListPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <Link href="/tierlists" className="text-sm opacity-70 hover:underline">
        ← Toutes les tier lists
      </Link>
      <Suspense fallback={<p className="mt-6">Chargement…</p>}>
        <TierList params={params} />
      </Suspense>
    </main>
  );
}

async function TierList({ params }: Props) {
  const { id } = await params;
  const tierList = await getTierList(id);
  if (!tierList) notFound();

  const [user, personnages] = await Promise.all([
    getCurrentUser(),
    getPersonnagesParIds(tierList.classements.map((c) => c.personnageId)),
  ]);

  // Qui a le droit de faire quoi (vérifié aussi côté serveur dans les actions)
  const estAuteur = user?.id === tierList.auteurId;
  const peutSupprimer = estAuteur || user?.role === "ADMIN";

  return (
    <article className="mt-4">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black">{tierList.titre}</h1>
          <p className="mt-1 opacity-70">
            par {nomAuteur(tierList.auteur)} · {tierList.createdAt.toLocaleDateString("fr-FR")}
          </p>
          {tierList.description && <p className="mt-3 max-w-2xl">{tierList.description}</p>}
        </div>

        {(estAuteur || peutSupprimer) && (
          <div className="flex gap-2">
            {estAuteur && (
              <Link
                href={`/tierlists/${tierList.id}/modifier`}
                className="rounded-lg bg-foreground px-4 py-2 font-semibold text-background transition hover:opacity-85"
              >
                Modifier
              </Link>
            )}
            {peutSupprimer && (
              <BoutonSupprimer
                action={supprimerTierList.bind(null, tierList.id)}
                message="Supprimer définitivement cette tier list ?"
              />
            )}
          </div>
        )}
      </header>

      <div className="mt-8 overflow-hidden rounded-2xl border-2 border-foreground">
        {RANGS.map((rang) => {
          const dansCeRang = tierList.classements.filter((c) => c.rang === rang);
          return (
            <div key={rang} className="flex min-h-28 border-b-2 border-foreground last:border-b-0">
              <div
                className={`flex w-16 shrink-0 items-center justify-center text-3xl font-black sm:w-20 ${COULEURS_RANGS[rang]}`}
              >
                {rang}
              </div>
              <ul className="flex flex-1 flex-wrap gap-2 p-2">
                {dansCeRang.map((c) => {
                  const perso = personnages.get(c.personnageId);
                  const nom = perso?.name?.en ?? "Inconnu";
                  return (
                    <li key={c.personnageId} className="w-24">
                      <Link
                        href={`/encyclopedie/personnages/${c.personnageId}`}
                        className="block rounded-lg p-1 text-center transition hover:bg-foreground/10"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={perso?.image_url ?? ""}
                          alt=""
                          className="aspect-square w-full rounded object-cover object-top"
                        />
                        <span className="mt-1 block truncate text-xs font-semibold">{nom}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </article>
  );
}