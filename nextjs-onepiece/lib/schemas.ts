import { z } from "zod";
import { RANGS } from "@/lib/rangs";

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

// ---------- Tier lists ----------

export const tierListSchema = z.object({
  titre: z
    .string({ error: "Le titre est obligatoire." })
    .trim()
    .min(3, { error: "Au moins 3 caractères." })
    .max(60, { error: "60 caractères maximum." }),
  description: z
    .string()
    .trim()
    .max(300, { error: "300 caractères maximum." })
    .transform((texte) => (texte === "" ? null : texte)), // vide = pas de description
  classements: z
    .array(
      z.object({
        personnageId: z.string().min(1).max(64),
        rang: z.enum(RANGS, { error: "Rang inconnu." }),
      }),
      { error: "Classement invalide." },
    )
    .min(1, { error: "Place au moins un personnage." })
    .max(60, { error: "60 personnages maximum." })
    .refine(
      (liste) => new Set(liste.map((c) => c.personnageId)).size === liste.length,
      { error: "Un personnage ne peut apparaître qu'une fois." },
    ),
});

export type TierListInput = z.infer<typeof tierListSchema>;