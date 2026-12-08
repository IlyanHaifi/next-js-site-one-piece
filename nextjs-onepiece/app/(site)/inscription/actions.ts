"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { inscriptionSchema } from "@/lib/schemas";

export type InscriptionState = {
  errors?: Partial<Record<"pseudo" | "email" | "motDePasse" | "confirmation", string[]>>;
  values?: { pseudo: string; email: string };
  message?: string;
};

export async function inscrire(
  _prevState: InscriptionState,
  formData: FormData,
): Promise<InscriptionState> {
  const raw = {
    pseudo: formData.get("pseudo"),
    email: formData.get("email"),
    motDePasse: formData.get("motDePasse"),
    confirmation: formData.get("confirmation"),
  };
  const values = {
    pseudo: String(raw.pseudo ?? ""),
    email: String(raw.email ?? ""),
  };

  const result = inscriptionSchema.safeParse(raw);
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  const { pseudo, email, motDePasse } = result.data;

  try {
    await auth.api.signUpEmail({
      body: { name: pseudo, email, password: motDePasse, username: pseudo },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      const code = error.body?.code;
      if (code === "USERNAME_IS_ALREADY_TAKEN") {
        return { errors: { pseudo: ["Ce pseudo est déjà pris."] }, values };
      }
      if (code === "USER_ALREADY_EXISTS" || code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        return { errors: { email: ["Un compte existe déjà avec cet email."] }, values };
      }
    }
    console.error(error);
    return { message: "L'inscription a échoué. Réessaie plus tard.", values };
  }

  redirect("/");
}