import Link from "next/link";
import { getPersonnages, PAR_PAGE } from "@/lib/onepiece";
import PersonnageCard from "@/components/PersonnageCard";

type Props = { searchParams: Promise<{ page?: string }> };

export default async function PersonnagesPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;

  // ?page=abc ou ?page=-3 → on revient à la page 1
  const page = Math.max(1, Number(pageParam) || 1);

  const personnages = await getPersonnages(page);

  // Calculé AVANT le filtre : on compte ce que l'API a vraiment renvoyé
  const aUnePageSuivante = personnages.length === PAR_PAGE;

  // On ne garde que les personnages qui ont une image
  const avecImage = personnages.filter((p) => p.image_url !== null);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Personnages</h1>
      <p className="mt-1 text-gray-600">Page {page}</p>

      {avecImage.length === 0 ? (
        <p className="mt-6">Aucun personnage sur cette page.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {avecImage.map((p) => (
            <PersonnageCard key={p.id} personnage={p} />
          ))}
        </div>
      )}

      <nav aria-label="Pagination" className="mt-10 flex items-center justify-between">
        {page > 1 ? (
          <Link
            href={`/encyclopedie/personnages?page=${page - 1}`}
            className="rounded-lg bg-black px-4 py-2 text-white hover:opacity-80"
          >
            ← Page précédente
          </Link>
        ) : (
          <span />
        )}

        {aUnePageSuivante && (
          <Link
            href={`/encyclopedie/personnages?page=${page + 1}`}
            className="rounded-lg bg-black px-4 py-2 text-white hover:opacity-80"
          >
            Page suivante →
          </Link>
        )}
      </nav>
    </main>
  );
}