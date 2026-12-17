// Lectures des tier lists dans la base (PostgreSQL via Prisma).
// "server-only" : ce fichier ne doit jamais être envoyé au navigateur.
import "server-only";
import { prisma } from "@/lib/prisma";

// Ce qu'on récupère pour chaque tier list : l'auteur et les personnages classés,
// rangés de S à D, puis dans l'ordre choisi par l'auteur
const avecDetails = {
  auteur: { select: { id: true, name: true, displayUsername: true } },
  classements: {
    select: { personnageId: true, rang: true, position: true },
    orderBy: [{ rang: "asc" as const }, { position: "asc" as const }],
  },
};

// Les dernières tier lists publiées, de la plus récente à la plus ancienne
export async function getTierLists() {
  return prisma.tierList.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: avecDetails,
  });
}

// Une seule tier list, ou null si elle n'existe pas
export async function getTierList(id: string) {
  return prisma.tierList.findUnique({
    where: { id },
    include: avecDetails,
  });
}

// Le nom affiché d'un auteur
export function nomAuteur(auteur: { name: string; displayUsername: string | null }) {
  return auteur.displayUsername ?? auteur.name;
}