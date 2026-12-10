"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { connexionSchema } from "@/lib/schemas";

export type ConnexionState = {
  errors?: Partial<Record<"email" | "motDePasse", string[]>>;
  values?: {email: string };
  message?: string;
};

export async function connecter(
  _prevState: ConnexionState,
  formData: FormData,
): Promise<ConnexionState> {
  const raw = {
    email: formData.get("email"),
    motDePasse: formData.get("motDePasse"),
  };
  const values = { email: String(raw.email ?? "") };

  const result = connexionSchema.safeParse(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  const { email, motDePasse } = result.data;

  try {
    await auth.api.signInEmail({
      body: { email, password: motDePasse },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
        return { message: "Email ou mot de passe incorrect.", values };
    }
    console.error(error);
        return { message: "La connexion a échoué. Réessaie plus tard.", values };
  }
  

  redirect("/");
}