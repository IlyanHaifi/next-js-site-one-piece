"use client";

import { useActionState, useMemo, useState } from "react";
import type { Candidat } from "@/lib/onepiece";
import { COULEURS_RANGS, RANGS, type Rang } from "@/lib/rangs";
import type { TierListState } from "@/app/(site)/tierlists/actions";

type Placement = { personnageId: string; rang: Rang };

type Props = {
  // La Server Action à appeler : création ou modification
  action: (state: TierListState, formData: FormData) => Promise<TierListState>;
  // Tous les personnages qu'on peut placer (avec image), du plus au moins recherché
  candidats: Candidat[];
  // Le contenu de départ quand on modifie une tier list existante
  initial?: { titre: string; description: string; classements: Placement[] };
  libelleBouton: string;
};

export function EditeurTierList({ action, candidats, initial, libelleBouton }: Props) {
  const [state, formAction, enCours] = useActionState<TierListState, FormData>(action, {});

  // Les personnages déjà placés, et dans quel rang
  const [placements, setPlacements] = useState<Placement[]>(initial?.classements ?? []);
  // Le rang dans lequel on ajoute quand on clique sur un personnage
  const [rangActif, setRangActif] = useState<Rang>("S");
  const [recherche, setRecherche] = useState("");

  // Pour retrouver vite un personnage par son id
  const parId = useMemo(() => new Map(candidats.map((c) => [c.id, c])), [candidats]);

  // Résultats de la recherche : pas déjà placés, nom qui contient le texte, 24 maximum
  const dejaPlaces = new Set(placements.map((p) => p.personnageId));
  const texte = recherche.trim().toLowerCase();
  const resultats = candidats
    .filter((c) => !dejaPlaces.has(c.id))
    .filter((c) => texte === "" || c.nom.toLowerCase().includes(texte))
    .slice(0, 24);

  function ajouter(personnageId: string) {
    setPlacements((liste) => [...liste, { personnageId, rang: rangActif }]);
  }

  function changerRang(personnageId: string, rang: Rang) {
    setPlacements((liste) => liste.map((p) => (p.personnageId === personnageId ? { ...p, rang } : p)));
  }

  function retirer(personnageId: string) {
    setPlacements((liste) => liste.filter((p) => p.personnageId !== personnageId));
  }

  // Ce qui part au serveur : rangés de S à D, dans l'ordre d'ajout
  const ordonnes = RANGS.flatMap((rang) => placements.filter((p) => p.rang === rang));

  const valeurs = state.values ?? initial;
  const erreurTitre = state.errors?.titre?.[0];
  const erreurDescription = state.errors?.description?.[0];
  const erreurClassements = state.errors?.classements?.[0];

  return (
    <form action={formAction} className="space-y-10" noValidate>
      {/* ---------- Titre et description ---------- */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="titre" className="font-semibold">
            Titre
          </label>
          <input
            id="titre"
            name="titre"
            defaultValue={valeurs?.titre}
            placeholder="Ex. Les plus forts du Nouveau Monde"
            aria-invalid={erreurTitre ? true : undefined}
            aria-describedby={erreurTitre ? "titre-erreur" : undefined}
            className="rounded-lg border-2 border-foreground bg-transparent px-3 py-2"
          />
          {erreurTitre && (
            <p id="titre-erreur" className="text-sm text-red-700">
              {erreurTitre}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="description" className="font-semibold">
            Description <span className="font-normal opacity-60">(facultative)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={2}
            defaultValue={valeurs?.description}
            placeholder="Selon quels critères as-tu classé ?"
            aria-invalid={erreurDescription ? true : undefined}
            aria-describedby={erreurDescription ? "description-erreur" : undefined}
            className="rounded-lg border-2 border-foreground bg-transparent px-3 py-2"
          />
          {erreurDescription && (
            <p id="description-erreur" className="text-sm text-red-700">
              {erreurDescription}
            </p>
          )}
        </div>
      </div>

      {/* ---------- Le tableau des rangs ---------- */}
      <section aria-label="Ta tier list" className="overflow-hidden rounded-2xl border-2 border-foreground">
        {RANGS.map((rang) => {
          const dansCeRang = placements.filter((p) => p.rang === rang);
          return (
            <div key={rang} className="flex min-h-24 border-b-2 border-foreground last:border-b-0">
              <div
                className={`flex w-16 shrink-0 items-center justify-center text-3xl font-black sm:w-20 ${COULEURS_RANGS[rang]}`}
              >
                {rang}
              </div>
              <ul className="flex flex-1 flex-wrap gap-2 p-2">
                {dansCeRang.length === 0 && (
                  <li className="self-center px-2 text-sm opacity-50">Aucun personnage</li>
                )}
                {dansCeRang.map(({ personnageId }) => {
                  const perso = parId.get(personnageId);
                  const nom = perso?.nom ?? "Inconnu";
                  return (
                    <li key={personnageId} className="w-24 rounded-lg bg-foreground/5 p-1 text-center">
                      {perso && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={perso.image} alt="" className="aspect-square w-full rounded object-cover object-top" />
                      )}
                      <p className="mt-1 truncate text-xs font-semibold">{nom}</p>
                      <div className="mt-1 flex gap-1">
                        <label htmlFor={`rang-${personnageId}`} className="sr-only">
                          Rang de {nom}
                        </label>
                        <select
                          id={`rang-${personnageId}`}
                          value={rang}
                          onChange={(e) => changerRang(personnageId, e.target.value as Rang)}
                          className="min-w-0 flex-1 rounded border border-foreground/40 bg-transparent text-xs"
                        >
                          {RANGS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => retirer(personnageId)}
                          aria-label={`Retirer ${nom}`}
                          className="rounded px-1 text-xs hover:bg-red-700 hover:text-white"
                        >
                          ✕
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>

      {/* Le classement part au serveur dans ce champ caché, sous forme de texte JSON */}
      <input type="hidden" name="classements" value={JSON.stringify(ordonnes)} />
      {erreurClassements && (
        <p role="alert" className="-mt-6 text-sm text-red-700">
          {erreurClassements}
        </p>
      )}

      {/* ---------- Ajouter des personnages ---------- */}
      <section aria-labelledby="ajouter-titre" className="space-y-4">
        <h2 id="ajouter-titre" className="text-xl font-bold">
          Ajouter des personnages
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">Ajouter dans le rang :</span>
          {RANGS.map((rang) => (
            <button
              key={rang}
              type="button"
              onClick={() => setRangActif(rang)}
              aria-pressed={rangActif === rang}
              className={`size-10 rounded-lg text-lg font-black transition ${
                rangActif === rang
                  ? `${COULEURS_RANGS[rang]} ring-2 ring-foreground ring-offset-2 ring-offset-background`
                  : "border-2 border-foreground/30"
              }`}
            >
              {rang}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="recherche-perso" className="sr-only">
            Rechercher un personnage à ajouter
          </label>
          <input
            id="recherche-perso"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            // Entrée ne doit pas envoyer tout le formulaire
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
            placeholder="Rechercher un personnage (ex. Zoro)"
            className="w-full max-w-md rounded-lg border-2 border-foreground bg-transparent px-3 py-2"
          />
        </div>

        {resultats.length === 0 ? (
          <p className="text-sm opacity-60">Aucun personnage trouvé.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {resultats.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => ajouter(c.id)}
                  className="w-full rounded-lg p-1 text-center transition hover:bg-foreground/10"
                  aria-label={`Ajouter ${c.nom} au rang ${rangActif}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt="" className="aspect-square w-full rounded object-cover object-top" />
                  <span className="mt-1 block truncate text-xs font-semibold">{c.nom}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------- Envoi ---------- */}
      {state.message && (
        <p role="alert" className="text-red-700">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={enCours}
        className="rounded-lg bg-foreground px-6 py-3 font-bold text-background transition hover:opacity-85 disabled:opacity-50"
      >
        {enCours ? "Enregistrement…" : libelleBouton}
      </button>
    </form>
  );
}