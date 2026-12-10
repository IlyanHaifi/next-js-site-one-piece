import type { Metadata } from "next";
import Link from "next/link";
import { ConnexionForm } from "./ConnexionForm";

export const metadata: Metadata = {
  title: "Connexion",
};

export default function ConnexionPage() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-3xl font-bold">Bon retour à bord pirate arghhhh babababababa</h1>
      <ConnexionForm />
      <p className="mt-6 text-sm">
        Pas encore de compte ? <Link href="/inscription" className="underline">S’inscrire</Link>
      </p>
    </main>
  );
}