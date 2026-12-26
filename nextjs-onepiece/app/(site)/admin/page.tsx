import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { nomAuteur } from "@/lib/tierlists";
import { supprimerTierListAdmin } from "./actions";

export const metadata: Metadata = {
  title: "Administration",
  robots: { index: false },
};

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-4xl p-6">
      <h1 className="text-3xl font-bold">Administration</h1>
      <p className="mt-1 opacity-75">Modération des tier lists</p>
      <Suspense fallback={<p className="mt-8">Chargement…</p>}>
        <ModerationTierLists />
      </Suspense>
    </main>
  );
}

async function ModerationTierLists() {
  await requireAdmin();

  const tierLists = await prisma.tierList.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      titre: true,
      createdAt: true,
      auteur: { select: { name: true, displayUsername: true } },
      _count: { select: { classements: true } },
    },
  });

  if (tierLists.length === 0) {
    return <p className="mt-8">Aucune tier list à modérer.</p>;
  }

  return (
    <ul className="mt-8 divide-y border-y">
      {tierLists.map((t) => (
        <li key={t.id} className="flex items-center justify-between gap-4 py-3">
          <div>
            <Link href={`/tierlists/${t.id}`} className="font-semibold underline">
              {t.titre}
            </Link>
            <p className="text-sm opacity-70">
              par {nomAuteur(t.auteur)} · {t._count.classements} personnages ·{" "}
              {t.createdAt.toLocaleDateString("fr-FR")}
            </p>
          </div>
          <form action={supprimerTierListAdmin.bind(null, t.id)}>
            <button type="submit" className="rounded bg-red-600 px-3 py-1 text-white">
              Supprimer
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}