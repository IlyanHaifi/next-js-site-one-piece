"use client";

import { useFormStatus } from "react-dom";

// Un bouton « Supprimer » qui demande confirmation avant d'appeler la Server Action
export function BoutonSupprimer({
  action,
  message = "Supprimer définitivement ?",
}: {
  action: () => Promise<void>;
  message?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      <Bouton />
    </form>
  );
}

function Bouton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg border-2 border-red-700 px-4 py-2 font-semibold text-red-700 transition hover:bg-red-700 hover:text-white disabled:opacity-50"
    >
      {pending ? "Suppression…" : "Supprimer"}
    </button>
  );
}