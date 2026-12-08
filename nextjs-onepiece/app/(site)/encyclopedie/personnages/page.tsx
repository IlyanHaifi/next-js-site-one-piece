import Link from "next/link";
import { getPersonnagesParPrime } from "@/lib/onepiece";
import PersonnageCard from "@/components/PersonnageCard";
import { Suspense } from "react";

type Props = { searchParams: Promise<{ page?: string }> };


export default  function PersonnagesPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Personnages</h1>
      <Suspense fallback={<p>Chargement…</p>}>
        <ListePersonnages searchParams={searchParams}></ListePersonnages>
      </Suspense>
    </main>
  );
}

async function ListePersonnages({searchParams}:Props) {
  const { page: pageParam } = await searchParams;

  const page = Math.max(1, Number(pageParam) || 1);

  const { personnages, aUnePageSuivante } = await getPersonnagesParPrime(page);

  return(
    <>
    <p className="mt-1 text-gray-600">Classés par prime · page {page}</p>
    {personnages.length === 0 ? (
      <p className="mt-6">Aucun personnage sur cette page.</p>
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

    </>
  )
}
