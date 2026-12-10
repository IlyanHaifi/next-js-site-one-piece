// Tous les appels à onepieceapi.com sont regroupés ici.
// Les pages importent ces fonctions au lieu d'écrire des fetch partout.
// Documentation de l'API : https://www.onepieceapi.com/documentation

const API = "https://www.onepieceapi.com/api";
export const PAR_PAGE = 16; // personnages affichés par page
const CACHE = { next: { revalidate: 86400 } }; // garde les réponses 24 h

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

// Une page de personnages, avec recherche par nom (facultative).
// UNE seule requête : l'API filtre, découpe en pages, et renvoie dans le
// header X-Total-Count le nombre de résultats qui correspondent à la recherche.
export async function getPersonnages(page: number, recherche?: string) {
  const parametres = new URLSearchParams({
    page: String(page),
    limit: String(PAR_PAGE),
  });
  if (recherche) parametres.set("q", recherche); // seulement si on cherche quelque chose

  const res = await fetch(`${API}/characters?${parametres}`, CACHE);
  if (!res.ok) throw new Error(`API personnages : ${res.status}`);

  const personnages: Personnage[] = await res.json();
  // Un header est toujours du texte : on le convertit en nombre
  const total = Number(res.headers.get("X-Total-Count") ?? personnages.length);

  return { personnages, total };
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