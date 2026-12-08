import type { Metadata } from "next";
import Link from "next/link";
import { InscriptionForm } from "./InscriptionForm";

export const metadata: Metadata = {
  title: "Inscription",
};

export default function InscriptionPage() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-3xl font-bold">Rejoindre l'équipage</h1>
      <InscriptionForm />
      <p className="mt-6 text-sm">
        Déjà membre ? <Link href="/connexion" className="underline">Se connecter</Link>
      </p>
    </main>
  );
}