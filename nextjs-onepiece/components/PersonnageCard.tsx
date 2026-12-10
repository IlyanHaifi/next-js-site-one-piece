import type { Personnage } from "@/lib/onepiece";
import Link from "next/link";

export default function PersonnageCard({ personnage }: { personnage: Personnage }) {
  const nom = personnage.name?.en ?? "Nom inconnu";

  return (
    <article className="overflow-hidden rounded-xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/encyclopedie/personnages/${personnage.id}`} className="block">
      {personnage.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={personnage.image_url}
          alt={`Portrait de ${nom}`}
          loading="lazy"
          className="aspect-[3/4] w-full object-cover object-top"
        />
      ) : (
        <div className="flex aspect-[3/4] w-full items-center justify-center bg-gray-200 text-4xl">
          ☠️
        </div>
      )}

      <div className="p-3">
        <h2 className="truncate font-semibold">{nom}</h2>
        {personnage.name?.jp && (
          <p className="truncate text-sm text-gray-500">{personnage.name.jp}</p>
        )}
      </div>
      </Link>      
    </article>
  );
}