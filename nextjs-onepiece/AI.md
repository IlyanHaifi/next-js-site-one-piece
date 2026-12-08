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



