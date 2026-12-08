import { z } from "zod";

const pseudo = z
  .string({ error: "Le pseudo est obligatoire." })
  .trim()
  .min(3, { error: "Au moins 3 caractères." })
  .max(20, { error: "20 caractères maximum." })
  .regex(/^[a-zA-Z0-9_.]+$/, {
    error: "Lettres, chiffres, point et tiret bas uniquement.",
  });

const email = z
  .string({ error: "L'email est obligatoire." })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Adresse email invalide." }));

const motDePasse = z
  .string({ error: "Le mot de passe est obligatoire." })
  .min(8, { error: "Au moins 8 caractères." })
  .max(128, { error: "128 caractères maximum." });

export const inscriptionSchema = z
  .object({
    pseudo,
    email,
    motDePasse,
    confirmation: z.string({ error: "Confirme ton mot de passe." }),
  })
  .refine((data) => data.motDePasse === data.confirmation, {
    error: "Les mots de passe ne correspondent pas.",
    path: ["confirmation"],
  });

export type InscriptionInput = z.infer<typeof inscriptionSchema>;

export const connexionSchema = z.object({
  email,
  motDePasse: z
    .string({ error: "Le mot de passe est obligatoire." })
    .min(1, { error: "Le mot de passe est obligatoire." })
    .max(128, { error: "Email ou mot de passe incorrect." }),
});

export type ConnexionInput = z.infer<typeof connexionSchema>;