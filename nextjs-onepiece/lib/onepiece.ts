// Tous les appels à onepieceapi.com sont regroupés ici.
// Les pages importent ces fonctions au lieu d'écrire des fetch partout.
// Documentation de l'API : https://www.onepieceapi.com/

const API = "https://www.onepieceapi.com/api";
export const PAR_PAGE = 8;     // personnages affichés par page
const LOT = 24;                // personnages demandés en parallèle à chaque tour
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

// Prime telle que renvoyée par /api/bounties
type Prime = {
  id: string;
  amount: number;
  character_id: string;
  is_active: boolean;
};

// ---------- Appels à l'API ----------

export async function getPersonnage(id: string): Promise<Personnage | null> {
  const res = await fetch(`${API}/characters/${encodeURIComponent(id)}`, CACHE);
  // 404 = id inconnu, 400 = id mal formé (l'API attend un UUID) :
  // dans les deux cas, le personnage n'existe pas
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`API personnage : ${res.status}`);
  return res.json();
}

// Toutes les primes actuelles, de la plus grosse à la plus petite
async function getToutesLesPrimes(): Promise<Prime[]> {
  const toutes: Prime[] = [];
  let page = 1;

  while (true) {
    const res = await fetch(
      `${API}/bounties?isActive=true&sort=high&limit=100&page=${page}`,
      CACHE,
    );
    if (!res.ok) throw new Error(`API primes : ${res.status}`);

    const primes: Prime[] = await res.json();
    toutes.push(...primes);

    if (primes.length < 100) break; // dernière page atteinte
    page++;
  }

  return toutes;
}

// Exactement PAR_PAGE personnages avec image, classés par prime
export async function getPersonnagesParPrime(page: number) {
  const primes = await getToutesLesPrimes();

  // Il en faut assez pour remplir toutes les pages jusqu'à celle-ci,
  // plus 1 pour savoir s'il existe une page suivante
  const besoin = page * PAR_PAGE + 1;

  const avecImage: Personnage[] = [];
  const dejaVus = new Set<string>();

  for (let i = 0; i < primes.length && avecImage.length < besoin; i += LOT) {
    // Les 24 personnages du lot sont demandés en même temps
    const lot = await Promise.all(
      primes.slice(i, i + LOT).map((prime) => getPersonnage(prime.character_id)),
    );

    for (const p of lot) {
      if (p && p.image_url && !dejaVus.has(p.id)) {
        dejaVus.add(p.id);
        avecImage.push(p);
      }
    }
  }

  const debut = (page - 1) * PAR_PAGE;

  return {
    personnages: avecImage.slice(debut, debut + PAR_PAGE),
    aUnePageSuivante: avecImage.length > page * PAR_PAGE,
  };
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