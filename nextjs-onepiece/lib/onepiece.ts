// Tous les appels à onepieceapi.com sont regroupés ici.
// Les pages importent ces fonctions au lieu d'écrire des fetch partout.
// Documentation de l'API : https://www.onepieceapi.com/documentation

import { cacheLife } from "next/cache";

const API = "https://www.onepieceapi.com/api";
export const PAR_PAGE = 16; // personnages affichés par page
const CACHE = { next: { revalidate: 86400 } }; // fiche d'un perso : gardée 24 h

// ---------- Types (calqués sur le schéma de l'API) ----------

// Chaque clé peut manquer selon le personnage
export type NomLocalise = {
  en: string | null;
  jp: string | null;
  romaji: string | null;
};

export type Statut = "Alive" | "Deceased" | "Unknown";
export type Haki = "observation" | "armament" | "conquerors";

export type PrimePersonnage = {
  id: string;
  amount: number | null; // en berries
  is_active: boolean;    // true = prime actuelle
  created_at: string;
};

export type FruitLie = {
  id: string;
  name: NomLocalise | null;
  type: string | null;     // Paramecia, Zoan, Logia…
  sub_type: string | null;
  image_url: string | null;
  is_active: boolean;      // false = ancien utilisateur
};

export type AffiliationLiee = {
  id: string;
  name: NomLocalise | null;
  is_active: boolean;      // false = ancien membre
};

export type ArmeLiee = {
  id: string;
  name: NomLocalise | null;
  category: "blade" | "polearm" | "projectile" | "other";
  type: string | null;     // Katana…
  grade: string | null;    // Supreme Grade, Great Grade…
  image_url: string | null;
  is_active: boolean;
};

export type RaceLiee = {
  id: string;
  slug: string;
  name: NomLocalise | null;
  kind: "natural" | "artificial";
};

export type Personnage = {
  id: string;
  name: NomLocalise | null;
  age: number | null;
  status: Statut;
  height: number | null;   // en centimètres
  blood_type: string | null;
  birthday: { day: number; month: number } | null;
  image_url: string | null;
  canon: boolean;
  extra_data: {
    origin: string | null;
    epithet: string | null;
    occupation: string | null;
    affiliation: string | null;
    first_appearance: string | null;
  } | null;
  bounties?: PrimePersonnage[];
  devil_fruits?: FruitLie[];
  affiliations?: AffiliationLiee[];
  weapons?: ArmeLiee[];
  haki?: Haki[];
  races?: RaceLiee[];
  first_chapter: number | null;
  first_episode: number | null;
};

// ---------- Appels à l'API ----------

// Un seul personnage, ou null s'il n'existe pas
export async function getPersonnage(id: string): Promise<Personnage | null> {
  const res = await fetch(`${API}/characters/${encodeURIComponent(id)}`, CACHE);
  // 404 = id inconnu, 400 = id mal formé (l'API attend un UUID) :
  // dans les deux cas, le personnage n'existe pas
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`API personnage : ${res.status}`);
  return res.json();
}

// ---------- Le catalogue complet (mis en cache) ----------

// L'API ne sait pas filtrer par camp (« tous les pirates »).
// On télécharge donc TOUS les personnages une fois, on les garde en cache
// une journée, puis on filtre, cherche, trie et découpe en pages nous-mêmes.
const PAR_REQUETE = 100; // maximum accepté par l'API

async function getTousLesPersonnages(): Promise<Personnage[]> {
  "use cache";
  cacheLife("days"); // re-téléchargé au plus une fois par jour

  // 1re requête : la première centaine + le nombre total (header X-Total-Count)
  const premiere = await fetch(`${API}/characters?limit=${PAR_REQUETE}&page=1`);
  if (!premiere.ok) throw new Error(`API personnages : ${premiere.status}`);
  const debut: Personnage[] = await premiere.json();

  const total = Number(premiere.headers.get("X-Total-Count") ?? debut.length);
  const nombreDeRequetes = Math.ceil(total / PAR_REQUETE);

  // Les pages 2, 3, 4… sont demandées toutes en même temps
  const suite = await Promise.all(
    Array.from({ length: nombreDeRequetes - 1 }, async (_, i) => {
      const res = await fetch(`${API}/characters?limit=${PAR_REQUETE}&page=${i + 2}`);
      if (!res.ok) throw new Error(`API personnages : ${res.status}`);
      return (await res.json()) as Personnage[];
    }),
  );

  return [...debut, ...suite.flat()];
}

// ---------- Les filtres du menu déroulant ----------

// Chaque filtre = des mots à chercher dans le nom (anglais) des organisations
// ACTUELLES du personnage. Pour ajouter un équipage : une ligne de plus.
export const FILTRES = [
  { valeur: "pirates", libelle: "Pirates (tous)", motsCles: ["pirates"] },
  { valeur: "marine", libelle: "Marine", motsCles: ["marine"] },
  { valeur: "revolution", libelle: "Armée révolutionnaire", motsCles: ["revolutionary"] },
  { valeur: "chapeau-de-paille", libelle: "Équipage du Chapeau de paille", motsCles: ["straw hat"] },
  { valeur: "roux", libelle: "Équipage du Roux", motsCles: ["red hair"] },
  { valeur: "barbe-blanche", libelle: "Équipage de Barbe Blanche", motsCles: ["whitebeard"] },
  { valeur: "barbe-noire", libelle: "Équipage de Barbe Noire", motsCles: ["blackbeard"] },
  { valeur: "big-mom", libelle: "Équipage de Big Mom", motsCles: ["big mom"] },
  { valeur: "cent-betes", libelle: "Équipage aux Cent Bêtes", motsCles: ["beasts pirates"] },
  { valeur: "gouvernement", libelle: "Membres du gouvernement", motsCles: ["world government", "cipher pol", "cp9", "cp-0", "five elders"]}
];

// Le personnage fait-il partie (actuellement) d'une organisation
// dont le nom contient l'un des mots-clés ?
function correspond(p: Personnage, motsCles: string[]): boolean {
  return (p.affiliations ?? []).some((a) => {
    if (!a.is_active) return false; // les anciens membres ne comptent pas
    const nom = (a.name?.en ?? "").toLowerCase();
    return motsCles.some((mot) => nom.includes(mot));
  });
}

// Le nom (anglais, japonais ou romaji) contient-il le texte cherché ?
function nomContient(p: Personnage, texte: string): boolean {
  const noms = [p.name?.en, p.name?.jp, p.name?.romaji];
  return noms.some((nom) => nom?.toLowerCase().includes(texte));
}

// ---------- La page demandée ----------

// Recherche + filtre + tri par prime + découpage en pages, sur le catalogue en cache.
// Aucune requête à l'API tant que le cache est valable.
export async function getPersonnages(page: number, recherche?: string, filtre?: string) {
  let liste = await getTousLesPersonnages();

  if (recherche) {
    const texte = recherche.toLowerCase();
    liste = liste.filter((p) => nomContient(p, texte));
  }

  const filtreChoisi = FILTRES.find((f) => f.valeur === filtre);
  if (filtreChoisi) {
    liste = liste.filter((p) => correspond(p, filtreChoisi.motsCles));
  }

  // Les plus grosses primes d'abord ; ceux sans prime à la fin
  liste = [...liste].sort((a, b) => (primeActuelle(b) ?? -1) - (primeActuelle(a) ?? -1));

  const debut = (page - 1) * PAR_PAGE;
  return {
    personnages: liste.slice(debut, debut + PAR_PAGE),
    total: liste.length,
  };
}

// ---------- Pour les tierlists ----------

// Version légère d'un personnage, envoyée au navigateur pour l'éditeur de tier list
export type Candidat = { id: string; nom: string; image: string };

// Tous les personnages qui ont une image, du plus recherché au moins recherché
export async function getCandidats(): Promise<Candidat[]> {
  const tous = await getTousLesPersonnages();
  return tous
    .filter((p) => p.image_url)
    .sort((a, b) => (primeActuelle(b) ?? -1) - (primeActuelle(a) ?? -1))
    .map((p) => ({ id: p.id, nom: p.name?.en ?? "Inconnu", image: p.image_url ?? "" }));
}

// Retrouve plusieurs personnages d'un coup DANS LE CACHE (aucune requête à l'API).
// Renvoie une Map : id → personnage. Un id inconnu est simplement absent.
export async function getPersonnagesParIds(ids: string[]): Promise<Map<string, Personnage>> {
  const voulus = new Set(ids);
  const tous = await getTousLesPersonnages();
  return new Map(tous.filter((p) => voulus.has(p.id)).map((p) => [p.id, p]));
}

// ---------- Petites fonctions utiles aux pages ----------

// Primes connues (montant non nul), de la plus petite à la plus grande
export function historiqueDesPrimes(p: Personnage): number[] {
  return (p.bounties ?? [])
    .map((b) => b.amount)
    .filter((montant): montant is number => montant !== null)
    .sort((a, b) => a - b);
}

// Prime active, ou à défaut la plus haute connue
export function primeActuelle(p: Personnage): number | null {
  const active = (p.bounties ?? []).find((b) => b.is_active && b.amount !== null);
  if (active) return active.amount;
  const historique = historiqueDesPrimes(p);
  return historique.length > 0 ? historique[historique.length - 1] : null;
}

export function formaterBerries(montant: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(montant)} ฿`;
}