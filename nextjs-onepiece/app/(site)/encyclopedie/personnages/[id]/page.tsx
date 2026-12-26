import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPersonnage, type Personnage } from "@/lib/onepiece";

type Props = { params: Promise<{ id: string }> };

// Titre de l'onglet = nom du personnage (utile pour le SEO)
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const perso = await getPersonnage(id);
  return { title: perso?.name?.en ?? "Personnage introuvable" };
}

export default function CardPersonnage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <Link href="/encyclopedie/personnages" className="text-sm opacity-70 hover:underline">
        ← Tous les personnages
      </Link>
      <Suspense fallback={<p className="mt-6 opacity-60">Chargement…</p>}>
        <CardPers params={params} />
      </Suspense>
    </main>
  );
}

async function CardPers({ params }: Props) {
  const { id } = await params;
  const perso = await getPersonnage(id);

  if (!perso) notFound();

  return (
    <div className="mt-4 space-y-6">
      <EnTete perso={perso} />

      <div className="grid gap-6 md:grid-cols-2">
        <Pouvoirs perso={perso} />
        <Equipages perso={perso} />
      </div>
    </div>
  );
}

// ---------- L'en-tête (ton bloc d'origine) ----------

function EnTete({ perso }: { perso: Personnage }) {
  return (
    <div className="relative flex flex-col gap-8 overflow-hidden rounded-3xl bg-linear-to-br from-[#0b1f3a] via-[#12305a] to-[#081426] p-6 shadow-2xl ring-2 ring-amber-400/40 sm:flex-row sm:items-center sm:p-10">
      <span aria-hidden className="pointer-events-none absolute -bottom-12 -right-8 select-none text-[14rem] opacity-10">
        ☠️
      </span>

      {perso.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={perso.image_url}
          alt={`Portrait de ${perso.name?.en}`}
          className="relative aspect-[3/4] w-56 shrink-0 rounded-2xl border-4 border-amber-400 object-cover object-top shadow-[0_0_40px_rgba(251,191,36,0.3)]"
        />
      ) : (
        <div className="relative flex aspect-[3/4] w-56 shrink-0 items-center justify-center rounded-2xl border-4 border-amber-400 bg-[#0b1f3a] text-6xl">
          ☠️
        </div>
      )}

      <div className="relative">
        <p className="inline-block -skew-x-6 bg-red-700 px-3 py-1 text-xs font-bold uppercase tracking-[0.3em] text-amber-100">
          Nom
        </p>
        <h1 className="mt-3 font-serif text-5xl font-black uppercase tracking-wide text-amber-300 drop-shadow-[0_3px_0_rgba(0,0,0,0.6)]">
          {perso.name?.en}
        </h1>
        <div className="mt-4 h-1 w-24 rounded-full bg-amber-400" />
      </div>
    </div>
  );
}

// ---------- Les panneaux ----------

function Panneau({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-linear-to-br from-[#0b1f3a] to-[#081426] p-6 text-amber-50 shadow-xl ring-2 ring-amber-400/30">
      <h2 className="inline-block -skew-x-6 bg-red-700 px-3 py-1 text-xs font-bold uppercase tracking-[0.3em] text-amber-100">
        {titre}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Vide({ children }: { children: ReactNode }) {
  return <p className="text-sm text-amber-100/50">{children}</p>;
}

function Pastille({ children, attenue = false }: { children: ReactNode; attenue?: boolean }) {
  return (
    <li
      className={`rounded-full px-3 py-1 text-sm ring-1 ${
        attenue ? "text-amber-100/50 ring-amber-100/20" : "bg-amber-400/10 text-amber-100 ring-amber-400/40"
      }`}
    >
      {children}
    </li>
  );
}

function Pouvoirs({ perso }: { perso: Personnage }) {
  const fruits = perso.devil_fruits ?? [];
  const hakis = perso.haki ?? [];
  const nomsHaki = { observation: "Observation", armament: "Armement", conquerors: "Rois" };

  return (
    <Panneau titre="Pouvoirs">
      <h3 className="text-sm text-amber-100/60">Fruit du démon</h3>
      {fruits.length === 0 ? (
        <Vide>Aucun fruit du démon.</Vide>
      ) : (
        <ul className="mt-2 space-y-3">
          {fruits.map((f) => (
            <li key={f.id} className="flex items-center gap-3">
              {f.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.image_url} alt="" className="size-12 rounded-lg bg-amber-100/10 object-contain" />
              ) : (
                <span aria-hidden className="flex size-12 items-center justify-center rounded-lg bg-amber-100/10 text-2xl">
                  🍇
                </span>
              )}
              <div>
                <p className="font-semibold">
                  {f.name?.en ?? "Fruit inconnu"}
                  {!f.is_active && <span className="ml-2 text-xs font-normal text-amber-100/50">(ancien)</span>}
                </p>
                <p className="text-sm text-amber-100/60">{[f.type, f.sub_type].filter(Boolean).join(" · ")}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-6 text-sm text-amber-100/60">Haki</h3>
      {hakis.length === 0 ? (
        <Vide>Aucun haki connu.</Vide>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-2">
          {hakis.map((h) => (
            <Pastille key={h}>Haki {nomsHaki[h] ?? h}</Pastille>
          ))}
        </ul>
      )}
    </Panneau>
  );
}

function Equipages({ perso }: { perso: Personnage }) {
  const affiliations = perso.affiliations ?? [];
  const actuelles = affiliations.filter((a) => a.is_active);
  const anciennes = affiliations.filter((a) => !a.is_active);

  return (
    <Panneau titre="Équipages et organisations">
      {affiliations.length === 0 && <Vide>Aucune affiliation connue.</Vide>}

      {actuelles.length > 0 && (
        <>
          <h3 className="text-sm text-amber-100/60">Actuels</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {actuelles.map((a) => (
              <Pastille key={a.id}>{a.name?.en ?? "Inconnu"}</Pastille>
            ))}
          </ul>
        </>
      )}

      {anciennes.length > 0 && (
        <>
          <h3 className="mt-5 text-sm text-amber-100/60">Anciens</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {anciennes.map((a) => (
              <Pastille key={a.id} attenue>
                {a.name?.en ?? "Inconnu"}
              </Pastille>
            ))}
          </ul>
        </>
      )}
    </Panneau>
  );
}