"use client";

import { useActionState } from "react";
import { inscrire, type InscriptionState } from "./actions";
import { SubmitButton } from "@/components/SubmitButton";

const champs = [
  { name: "pseudo", label: "Pseudo", type: "text", autoComplete: "username" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "motDePasse", label: "Mot de passe", type: "password", autoComplete: "new-password" },
  { name: "confirmation", label: "Confirmer le mot de passe", type: "password", autoComplete: "new-password" },
] as const;

export function InscriptionForm() {
  const [state, formAction] = useActionState<InscriptionState, FormData>(inscrire, {});

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {champs.map((champ) => {
        const erreur = state.errors?.[champ.name]?.[0];
        const valeur =
          champ.name === "pseudo" || champ.name === "email"
            ? state.values?.[champ.name]
            : undefined;
        return (
          <div key={champ.name} className="flex flex-col gap-1">
            <label htmlFor={champ.name} className="font-medium">
              {champ.label}
            </label>
            <input
              id={champ.name}
              name={champ.name}
              type={champ.type}
              autoComplete={champ.autoComplete}
              defaultValue={valeur}
              aria-invalid={erreur ? true : undefined}
              aria-describedby={erreur ? `${champ.name}-erreur` : undefined}
              className="rounded border px-3 py-2"
            />
            {erreur && (
              <p id={`${champ.name}-erreur`} className="text-sm text-red-600">
                {erreur}
              </p>
            )}
          </div>
        );
      })}

      {state.message && (
        <p role="alert" className="text-red-600">
          {state.message}
        </p>
      )}

      <SubmitButton>Créer mon compte</SubmitButton>
    </form>
  );
}