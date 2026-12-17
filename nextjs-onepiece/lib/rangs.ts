// Les rangs d'une tier list, du meilleur au moins bon.
// Fichier sans "server-only" : il sert aussi au composant client de l'éditeur.

export const RANGS = ["S", "A", "B", "C", "D"] as const;

export type Rang = (typeof RANGS)[number];

// Couleur de l'étiquette de chaque rang (classes Tailwind écrites en entier)
export const COULEURS_RANGS: Record<Rang, string> = {
  S: "bg-red-600 text-white",
  A: "bg-orange-500 text-white",
  B: "bg-amber-400 text-foreground",
  C: "bg-lime-500 text-foreground",
  D: "bg-sky-500 text-white",
};