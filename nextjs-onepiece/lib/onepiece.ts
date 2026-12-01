// Tous les appels à onepieceapi.com sont regroupés ici.
// Les pages importent ces fonctions au lieu d'écrire des fetch partout.

const API = "https://www.onepieceapi.com/api";
export const PAR_PAGE = 8;     // personnages affichés par page
const LOT = 24;                // personnages demandés en parallèle à chaque tour
const CACHE = { next: { revalidate: 86400 } }; // garde les réponses 24 h

export type Personnage = {
  id: string;
  name: { en: string; jp: string; romaji: string } | null;
  image_url: string | null;
  status: string;
};

type Prime = {
  id: string;
  amount: number;
  character_id: string;
  is_active: boolean;
};

export async function getPersonnage(id: string): Promise<Personnage | null> {
  const res = await fetch(`${API}/characters/${id}`, CACHE);
  if (res.status === 404) return null;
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