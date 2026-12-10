"use client";

import { useActionState } from "react";
import { connecter, type ConnexionState } from "./actions";
import { SubmitButton } from "@/components/SubmitButton";

const champs = [
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "motDePasse", label: "Mot de passe", type: "password", autoComplete: "current-password" },
] as const;

export function ConnexionForm() {
  const [state, formAction] = useActionState<ConnexionState, FormData>(connecter, {});

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {champs.map((champ) => {
        const erreur = state.errors?.[champ.name]?.[0];
        const valeur =
          champ.name === "email"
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

      <SubmitButton>Me connecter</SubmitButton>
    </form>
  );
}