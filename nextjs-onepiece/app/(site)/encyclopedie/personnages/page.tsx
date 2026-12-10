import Link from "next/link";
import { Suspense } from "react";
import { FILTRES, getPersonnages, PAR_PAGE } from "@/lib/onepiece";
import PersonnageCard from "@/components/PersonnageCard";

type Props = {
  searchParams: Promise<{ page?: string; q?: string; camp?: string }>;
};

export default function PersonnagesPage({ searchParams }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Personnages</h1>
      <Suspense fallback={<p className="mt-6">Chargement…</p>}>
        <ListePersonnages searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ListePersonnages({ searchParams }: Props) {
  const { page: pageParam, q, camp } = await searchParams;

  const page = Math.max(1, Number(pageParam) || 1);
  const recherche = q?.trim() ?? "";
  // On ne garde le filtre que s'il fait partie de la liste prévue
  const filtre = FILTRES.find((f) => f.valeur === camp);

  const { personnages, total } = await getPersonnages(page, recherche, filtre?.valeur);

  const nombreDePages = Math.ceil(total / PAR_PAGE);
  const aUnePageSuivante = page < nombreDePages;

  // Adresse d'une autre page, en gardant la recherche et le filtre en cours
  function lienPage(numero: number) {
    const parametres = new URLSearchParams({ page: String(numero) });
    if (recherche) parametres.set("q", recherche);
    if (filtre) parametres.set("camp", filtre.valeur);
    return `/encyclopedie/personnages?${parametres}`;
  }

  const nombre = total.toLocaleString("fr-FR");

  return (
    <>
      {/* Formulaire HTML classique : en le validant, le navigateur ouvre ?q=…&camp=… */}
      <form action="/encyclopedie/personnages" className="mt-6 flex flex-wrap gap-2">
        <label htmlFor="q" className="sr-only">
          Rechercher un personnage
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={recherche}
          placeholder="Rechercher un personnage (ex. Luffy)"
          className="w-full max-w-md rounded-lg border-2 border-foreground bg-transparent px-3 py-2"
        />

        <label htmlFor="camp" className="sr-only">
          Filtrer par camp ou équipage
        </label>
        <select
          id="camp"
          name="camp"
          defaultValue={filtre?.valeur ?? ""}
          className="rounded-lg border-2 border-foreground bg-transparent px-3 py-2"
        >
          <option value="">Tous</option>
          {FILTRES.map((f) => (
            <option key={f.valeur} value={f.valeur}>
              {f.libelle}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-lg bg-foreground px-4 py-2 text-background hover:opacity-80"
        >
          Rechercher
        </button>
      </form>

      <p className="mt-4">
        {nombre} personnage{total > 1 ? "s" : ""}
        {filtre && ` · ${filtre.libelle}`}
        {recherche && ` · « ${recherche} »`}
        {nombreDePages > 1 && ` · page ${page} sur ${nombreDePages}`}
      </p>

      {personnages.length === 0 ? (
        <p className="mt-6">Aucun personnage trouvé.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
          {personnages.map((p) => (
            <PersonnageCard key={p.id} personnage={p} />
          ))}
        </div>
      )}

      <nav aria-label="Pagination" className="mt-10 flex items-center justify-between">
        {page > 1 ? (
          <Link
            href={lienPage(page - 1)}
            className="rounded-lg bg-foreground px-4 py-2 text-background hover:opacity-80"
          >
            ← Page précédente
          </Link>
        ) : (
          <span />
        )}

        {aUnePageSuivante && (
          <Link
            href={lienPage(page + 1)}
            className="rounded-lg bg-foreground px-4 py-2 text-background hover:opacity-80"
          >
            Page suivante →
          </Link>
        )}
      </nav>
    </>
  );
}