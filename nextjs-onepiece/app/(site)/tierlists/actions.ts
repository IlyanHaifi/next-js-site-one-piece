"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { tierListSchema, type TierListInput } from "@/lib/schemas";
import { getPersonnagesParIds } from "@/lib/onepiece";

export type TierListState = {
  errors?: Partial<Record<"titre" | "description" | "classements", string[]>>;
  values?: { titre: string; description: string };
  message?: string;
};

// ---------- Vérification commune à la création et à la modification ----------

async function verifier(
  formData: FormData,
): Promise<{ ok: true; data: TierListInput } | { ok: false; state: TierListState }> {
  const titre = String(formData.get("titre") ?? "");
  const description = String(formData.get("description") ?? "");
  const values = { titre, description };

  // Les classements arrivent sous forme de texte JSON (champ caché du formulaire)
  let classements: unknown = [];
  try {
    classements = JSON.parse(String(formData.get("classements") ?? "[]"));
  } catch {
    classements = [];
  }

  const result = tierListSchema.safeParse({ titre, description, classements });
  if (!result.success) {
    return { ok: false, state: { errors: z.flattenError(result.error).fieldErrors, values } };
  }

  // Chaque personnage doit exister dans l'encyclopédie (on vérifie dans le catalogue en cache)
  const ids = result.data.classements.map((c) => c.personnageId);
  const connus = await getPersonnagesParIds(ids);
  if (connus.size !== ids.length) {
    return {
      ok: false,
      state: { errors: { classements: ["Un des personnages est inconnu."] }, values },
    };
  }

  return { ok: true, data: result.data };
}

// Les lignes à enregistrer, avec leur position dans la liste
function lignes(data: TierListInput) {
  return data.classements.map((c, position) => ({
    personnageId: c.personnageId,
    rang: c.rang,
    position,
  }));
}

// ---------- CREATE ----------

export async function creerTierList(
  _prevState: TierListState,
  formData: FormData,
): Promise<TierListState> {
  const user = await requireUser(); // pas connecté → redirigé vers /connexion

  const verification = await verifier(formData);
  if (!verification.ok) return verification.state;
  const { data } = verification;

  let id: string;
  try {
    const tierList = await prisma.tierList.create({
      data: {
        titre: data.titre,
        description: data.description,
        auteurId: user.id, // l'auteur vient de la session, jamais du formulaire
        classements: { create: lignes(data) },
      },
      select: { id: true },
    });
    id = tierList.id;
  } catch (error) {
    console.error(error);
    return {
      message: "L'enregistrement a échoué. Réessaie plus tard.",
      values: { titre: data.titre, description: data.description ?? "" },
    };
  }

  redirect(`/tierlists/${id}`);
}

// ---------- UPDATE ----------

export async function modifierTierList(
  id: string,
  _prevState: TierListState,
  formData: FormData,
): Promise<TierListState> {
  const user = await requireUser();

  // Seul l'auteur peut modifier SA tier list
  const existante = await prisma.tierList.findUnique({
    where: { id },
    select: { auteurId: true },
  });
  if (!existante || existante.auteurId !== user.id) {
    return { message: "Tu ne peux modifier que tes propres tier lists." };
  }

  const verification = await verifier(formData);
  if (!verification.ok) return verification.state;
  const { data } = verification;

  try {
    await prisma.tierList.update({
      where: { id },
      data: {
        titre: data.titre,
        description: data.description,
        // On remplace tout le classement : on efface les anciennes lignes, on recrée les nouvelles
        classements: { deleteMany: {}, create: lignes(data) },
      },
    });
  } catch (error) {
    console.error(error);
    return {
      message: "La modification a échoué. Réessaie plus tard.",
      values: { titre: data.titre, description: data.description ?? "" },
    };
  }

  redirect(`/tierlists/${id}`);
}

// ---------- DELETE ----------

export async function supprimerTierList(id: string): Promise<void> {
  const user = await requireUser();

  const existante = await prisma.tierList.findUnique({
    where: { id },
    select: { auteurId: true },
  });
  if (!existante) redirect("/tierlists");

  // L'auteur peut supprimer sa tier list ; un admin peut supprimer n'importe laquelle (modération)
  const autorise = existante.auteurId === user.id || user.role === "ADMIN";
  if (!autorise) redirect(`/tierlists/${id}`);

  await prisma.tierList.delete({ where: { id } }); // ses classements partent avec (onDelete: Cascade)
  redirect("/tierlists");
}