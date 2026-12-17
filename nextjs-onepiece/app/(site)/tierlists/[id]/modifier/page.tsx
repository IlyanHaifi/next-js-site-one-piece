import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getTierList } from "@/lib/tierlists";
import { getCandidats } from "@/lib/onepiece";
import { EditeurTierList } from "@/components/EditeurTierList";
import { modifierTierList } from "../../actions";

export const metadata: Metadata = {
  title: "Modifier ma tier list",
};

type Props = { params: Promise<{ id: string }> };

export default function ModifierTierListPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <h1 className="text-3xl font-bold">Modifier ma tier list</h1>
      <p className="mt-1 mb-8 opacity-75">
        Change le titre, déplace les personnages d’un rang à l’autre, ajoutes-en ou retires-en.
      </p>
      <Suspense fallback={<p>Chargement…</p>}>
        <Formulaire params={params} />
      </Suspense>
    </main>
  );
}

async function Formulaire({ params }: Props) {
  const { id } = await params;
  const user = await requireUser();

  const tierList = await getTierList(id);
  if (!tierList) notFound();
  // Ce n'est pas la sienne : retour à la tier list (l'action vérifie aussi)
  if (tierList.auteurId !== user.id) redirect(`/tierlists/${id}`);

  const candidats = await getCandidats();

  return (
    <>
      <Link href={`/tierlists/${id}`} className="mb-6 inline-block text-sm opacity-70 hover:underline">
        ← Annuler et revenir à la tier list
      </Link>
      <EditeurTierList
        action={modifierTierList.bind(null, id)}
        candidats={candidats}
        initial={{
          titre: tierList.titre,
          description: tierList.description ?? "",
          classements: tierList.classements.map((c) => ({ personnageId: c.personnageId, rang: c.rang })),
        }}
        libelleBouton="Enregistrer les modifications"
      />
    </>
  );
}