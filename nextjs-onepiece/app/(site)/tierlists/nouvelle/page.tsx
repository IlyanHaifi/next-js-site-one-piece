import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { getCandidats } from "@/lib/onepiece";
import { EditeurTierList } from "@/components/EditeurTierList";
import { creerTierList } from "../actions";

export const metadata: Metadata = {
  title: "Nouvelle tier list",
};

export default function NouvelleTierListPage() {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <Link href="/tierlists" className="text-sm opacity-70 hover:underline">
        ← Toutes les tier lists
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Nouvelle tier list</h1>
      <p className="mt-1 mb-8 opacity-75">
        Choisis un rang, puis clique sur les personnages pour les y placer.
      </p>

      <Suspense fallback={<p>Chargement…</p>}>
        <Formulaire />
      </Suspense>
    </main>
  );
}

async function Formulaire() {
  await requireUser(); // pas connecté → redirigé vers /connexion
  const candidats = await getCandidats();

  return (
    <EditeurTierList action={creerTierList} candidats={candidats} libelleBouton="Publier ma tier list" />
  );
}