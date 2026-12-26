# Journal d'utilisation de l'IA

## 01/12/2026 → 08/12/2026 · Ilyan · Claude Code (Claude Opus 5.5)

**Demande**
Par quoi commencer l'authentification, puis mise en place de la base
PostgreSQL avec Prisma, qui est un prérequis de Better Auth.

**Ce que l'IA a fait**

- Explication et code de la configuration Prisma 7 (`prisma7.config.ts`, `lib/prisma.ts`)
  et d'une page de test temporaire (`/test-db`).
- Diagnostic d'une erreur P1001 : le Wi-Fi de l'IUT bloque le port 5432 de PostgreSQL
  (le port 443 passe).

**Gardé**
- Neon comme hébergeur PostgreSQL (gratuit, compatible Vercel).
- Prisma 7, version fixée : la version 8 n'est pas supportée par Better Auth.
- Deux adresses dans `.env` : `DATABASE_URL` (avec pooler, pour le site) et
  `DIRECT_URL` (sans pooler, pour les migrations).
- `import "server-only"` dans `lib/prisma.ts`, et le script `postinstall: prisma generate`
  (le dossier `generated/` n'est pas versionné).

**Modifié / rejeté**
- Adaptateur `@prisma/adapter-pg` remplacé par `@prisma/adapter-neon` (WebSocket, port 443),
  pour que le site fonctionne sur le Wi-Fi de l'IUT.
- Base locale avec Docker proposée par l'IA : rejetée, je préfère travailler directement sur Neon.
  Les migrations se feront en partage de connexion.




## 08/12/2026 · Ilyan · Claude Code (Claude Opus 5.5)

**Demande**
Installer Better Auth et créer les tables d'authentification, puis réaliser la page d'inscription.

**Ce que l'IA a fait**

- Correction du code `lib/auth.ts` (Better Auth + adaptateur Prisma)
- Correction du code `/inscription` : Server Action `inscrire` (`actions.ts`),
  formulaire client avec `useActionState` (`InscriptionForm.tsx`), et `page.tsx`.
- Correction de mes schémas Zod (`lib/schemas.ts`) et de mon `SubmitButton.tsx`.

**Gardé**
- Pseudo unique et public avec le plugin `username`.
- Champ `role` avec `MEMBRE` par défaut et `input: false` : un utilisateur ne peut pas s'inscrire
  directement en `ADMIN` en envoyant lui-même ce champ. Le premier admin sera nommé
  par une requête SQL dans Neon.
- Les erreurs Better Auth (pseudo ou email déjà pris) sont traduites en messages français
  sous le bon champ. Les mots de passe ne sont jamais renvoyés au formulaire.


**Modifié / rejeté**
- `SubmitButton.tsx` : j'avais importé un composant `Button` (style shadcn/ui, non installé).
  Remplacé par une balise `<button>` native avec `useFormStatus` pour désactiver le bouton
  pendant l'envoi.
- Message « Un compte existe déjà avec cet email » : gardé en connaissant le risque
  (il révèle qu'un email est inscrit). La parade, un email de confirmation, est trop lourde
  pour le projet.



## 10/12/2026 → 26/12/2026 · Ilyan · Claude Code (Claude Opus 5.5)

**Demande**
Page d'administration pour modérer les tier lists.

**Ce que l'IA a fait**

- Diagnostic de l'échec de l'inscription en production : `BETTER_AUTH_SECRET` absente sur Vercel.

**Gardé**
- `requireAdmin()` à la fois dans la page `/admin` et dans l'action de suppression : une Server Action
  peut être appelée directement, sans passer par la page.
- `deleteMany` plutôt que `delete`, qui ne plante pas si la tier list a déjà été supprimée.
- Premier admin nommé par une requête SQL dans Neon, pas par le site.

**Modifié / rejeté**
- Mon `requireAdmin` comparait le rôle à `"admin"` en minuscules et renvoyait un membre vers `/connexion` :
  corrigé en `"ADMIN"`, avec réutilisation de `requireUser` et redirection vers l'accueil.
- `signOut()` appelé sans `headers` : ajoutés, sinon Better Auth ne sait pas quelle session supprimer.
- Un `if` écrit directement dans le JSX pour le lien Admin : remplacé par `&&`.
