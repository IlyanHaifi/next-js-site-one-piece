import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Debats",
  robots: { index: false },
};



export default function DebatsPage() {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="text-3xl font-bold">Debats</h1>
      </main>
    );
  }