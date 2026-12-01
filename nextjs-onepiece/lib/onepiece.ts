
const API = "https://www.onepieceapi.com/api";
export const PAR_PAGE = 24;

export type Personnage = {
  id: string;
  name: { en: string; jp: string; romaji: string } | null;
  image_url: string | null;
  status: string;
};

export async function getPersonnages(page: number): Promise<Personnage[]> {
  const res = await fetch(`${API}/characters?limit=${PAR_PAGE}&page=${page}`, {
    next: { revalidate: 86400 }, // garde la réponse en cache 24 h
  });
  if (!res.ok) throw new Error(`API personnages : ${res.status}`);
  return res.json();
}