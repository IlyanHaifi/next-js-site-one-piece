import { Suspense } from "react";
import { getPersonnage } from "@/lib/onepiece";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id : string }> };

export default function CardPersonnage({params}: Props){

    return(
        <main className="mx-auto w-full max-w-6xl p-6">
            <Suspense fallback={<p className="text-zinc-400">Chargement…</p>}>
                <CardPers params={params}></CardPers>
            </Suspense>
        </main>
    )
}

async function CardPers({params}:Props) {
    const { id: PersoParam } = await params;
    const nomPerso=  await getPersonnage(PersoParam)

    if (!nomPerso) notFound();
    
    return (
        <div>
            <div className="relative flex flex-col gap-8 overflow-hidden rounded-3xl bg-linear-to-br from-[#0b1f3a] via-[#12305a] to-[#081426] p-6 shadow-2xl ring-2 ring-amber-400/40 sm:flex-row sm:items-center sm:p-10">

                <span aria-hidden className="pointer-events-none absolute -bottom-12 -right-8 select-none text-[14rem] opacity-10">
                    ☠️
                </span>

                {nomPerso.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={nomPerso.image_url} alt={`Portrait de ${nomPerso.name?.en}`} className="relative aspect-[3/4] w-56 shrink-0 rounded-2xl border-4 border-amber-400 object-cover shadow-[0_0_40px_rgba(251,191,36,0.3)]" />
                ) : (
                <div className="relative flex aspect-[3/4] w-56 shrink-0 items-center justify-center rounded-2xl border-4 border-amber-400 bg-[#0b1f3a] text-6xl">☠️</div>
                )}

                <div className="relative">
                    <p className="inline-block -skew-x-6 bg-red-700 px-3 py-1 text-xs font-bold uppercase tracking-[0.3em] text-amber-100">Nom</p>
                    <p className="mt-3 font-serif text-5xl font-black uppercase tracking-wide text-amber-300 drop-shadow-[0_3px_0_rgba(0,0,0,0.6)]">{nomPerso.name?.en}</p>
                    <div className="mt-4 h-1 w-24 rounded-full bg-amber-400" />
                </div>
            </div>
             <div className="relative flex flex-col gap-8 overflow-hidden rounded-3xl bg-linear-to-br from-[#0b1f3a] via-[#12305a] to-[#081426] p-6 shadow-2xl ring-2 ring-amber-400/40 sm:flex-row sm:items-center sm:p-10">

            <p>papa</p>
             </div>
        </div>
    )

}