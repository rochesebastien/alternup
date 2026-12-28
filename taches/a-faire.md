# Journal des plans et revues

Ce fichier est le **journal de travail** du projet : un plan par lot livré, suivi de sa revue.
Les entrées sont **chronologiques** (la plus ancienne en haut, la plus récente en bas) et ne
sont pas réécrites après coup — une décision revenue en arrière est annotée dans l'entrée qui
la révise, pas effacée de celle qui l'a prise.

- Les **règles de code** issues de ces lots vivent dans `taches/lecons.md`.
- L'**étude de marché** qui alimente la roadmap est dans `taches/etude-marche.md`.
- La **stack** et les conventions courantes sont décrites dans `CLAUDE.md` et `README.md`.

Un nouveau lot s'ouvre par un titre `## <date> — <sujet>`, une liste de tâches cochables, puis
une section `### Revue` une fois le lot terminé. (Les entrées les plus anciennes portent un
numéro d'issue au lieu d'une date — format conservé tel quel.)

**Ce qui reste ouvert** — les seules cases `- [ ]` encore pertinentes du fichier :
le backlog P1 de la roadmap « game breakers » (2026-07-28), la dette signalée dans
« Reste à traiter » du lot 2026-08-03, et le « Reste à faire » de la mission
split + veille ci-dessous.

---

## 2026-08-30 — Mission split + veille (entrée épinglée en tête, dérogation à l'ordre chronologique)

> Branche : `claude/alternup-split-veille-omul5x`. Mission en 7 phases : split de l'app en
> deux espaces par rôle (`/tuteur`, `/alternant`) + module de veille d'offres d'alternance.
> Décisions de gate : **v1 alternance seule** (pas de stages), **ingestion LBA seule**
> (les offres France Travail arrivent via l'export LBA), déclenchement par **Schedule Job
> Dokploy** (`docker exec`, cron `30 3 * * *` UTC).

### Phases

- [x] **Phase 0 — Discovery + gate** : 5 rapports (`docs/plans/discovery/`) + synthèse ;
      décisions actées (alternance seule, LBA seule, pas de Nitro tasks).
- [x] **Phase 1 — ADRs** : `docs/adr/0001` (espaces par rôle) à `0004` (page offres v1).
- [x] **Phase 2 — Split espaces** : `layouts/` (public / tuteur / alternant / default),
      pages éclatées sous `pages/tuteur/` et `pages/alternant/`, garde par préfixe
      (`middleware/space.global.ts`), redirections legacy
      (`middleware/legacy-redirect.global.ts`), liens en base migrés.
- [x] **Phase 3 — Modèle de données veille** : `Offre`, `OffreSource`, `OffreUserStatut`,
      `ScrapeRun` + enums (miroir `shared/utils/enums.ts`), migrations `veille_offres`
      et `offres_trgm_indexes`.
- [x] **Phase 4 — Ingestion + exposition** : `scripts/ingest-offres.ts` (source LBA via
      export quotidien, dédup url/hash, expiration douce, verrou, ScrapeRuns — exécuté et
      validé avec données réelles sandbox), endpoints `/api/offres*`, page
      `/alternant/offres`.
- [x] ~~**Phase 5 — Sources Firecrawl (stages)**~~ **ANNULÉE** : aucun site cible retenu,
      LBA suffit pour la v1 — les stages restent hors périmètre (décision de gate confirmée).
- [x] **Phase 6 — Finalisation** : alerte webhook d'échec de run (`ALERTE_WEBHOOK_URL`),
      `.env.example`, section « Veille d'offres » de `docs/deploy-dokploy.md`,
      `docs/veille.md`, mises à jour `README.md` / `AGENTS.md`, cette entrée de journal.

### Revue

**Livré** : deux espaces par rôle complets (layouts, nav dédiées, garde et layout résolus
par préfixe de route, redirections des anciennes URLs) ; module veille de bout en bout —
4 modèles Prisma + 3 migrations, script d'ingestion idempotent journalisé en base
(`scrape_runs`) avec alerte webhook optionnelle, API filtrée/paginée server-side, page
offres avec suivi de candidature ; documentation d'exploitation (`docs/veille.md`) et de
déploiement (section dédiée de `docs/deploy-dokploy.md`).

**Décisions clés** : v1 alternance seule ; une seule source (LBA, qui relaie déjà France
Travail) derrière une interface `SourceIngestion` extensible ; script isolé hors Nitro
déclenché par Dokploy plutôt que Nitro tasks (expérimentales) ; expiration douce (3 jours,
garde anti-expiration massive à 50 %) plutôt que suppression ; l'alerte d'échec est
best-effort et ne peut jamais faire échouer le run.

**Reste à faire (côté utilisateur, en prod)** :

- [ ] Créer la clé **LBA de production** sur api.apprentissage.beta.gouv.fr et renseigner
      `LBA_API_KEY` sur le service Dokploy.
- [ ] Créer le **Schedule Job** dans l'UI Dokploy (type Application,
      `node scripts/ingest-offres.ts`, cron `30 3 * * *` — cf. `docs/deploy-dokploy.md` §4).
- [ ] Définir `ALERTE_WEBHOOK_URL` (optionnel mais recommandé) pour être prévenu des runs
      en échec.

## Fonctionnalités retirées de la landing, à construire

Retirées de `pages/index.vue` et `pages/features.vue` le 2026-08-30 : la landing
les promettait, le code ne les implémente pas. Toute réintroduction dans le
marketing suppose la fonctionnalité livrée d'abord.

### Audience « École » (bloc entier)
- [ ] Rôle École dans `Role` — `shared/utils/enums.ts` ne connaît que
      `Tutor` / `Alternant` / `Stagiaire`. Retiré : onglet « Écoles », audience
      `school` sur toutes les fiches, mention « et les écoles » du sous-titre.
- [ ] **Pilotage par promotion** — « une vue agrégée par promo : taux de rendus,
      alertes ouvertes, visites en retard ». Aucune notion de promotion dans le
      schéma, aucune route d'agrégation.
- [ ] **Comparaison inter-promotions** — aucune API correspondante.
- [ ] **Export Excel/CSV pour les jurys** — aucune route d'export dans `server/api/`.
- [ ] **Conformité & traçabilité** (carte entière), dont :
  - [ ] **Conventions signées électroniquement** — aucun modèle « convention »
        (seul `docs/plans/discovery/b-conventions.md`, exploratoire, en parle).
  - [ ] **Audit log complet** — aucun module d'audit générique.
  - [ ] **Conservation RGPD configurable** — aucun réglage de rétention.

### Notifications et invitations par e-mail
- [ ] **Notifications par e-mail** — aucun envoi de mail dans `server/` (ni
      nodemailer, ni SMTP, ni service tiers). `notifyUser` écrit en base : le fil
      est in-app uniquement. Landing corrigée en « rappels dans l'application ».
- [ ] **Invitation par e-mail** — `server/api/invitations/index.post.ts` :
      « Pas d'envoi d'email pour l'instant : le tuteur transmet lui-même le lien. »
      Landing corrigée en « lien d'invitation à transmettre ».
- [ ] **Seuils d'alerte configurables par promo** — le scoring de
      `server/utils/risk.ts` n'expose aucun réglage.

### Fiche apprenant : promo, entreprise, année, statut
- [ ] **Filtres par promo / entreprise / année / statut** sur le roster tuteur —
      `pages/tuteur/alternants/index.vue` n'offre que la bascule cartes/tableau ;
      le modèle `User` ne porte ni promo, ni entreprise, ni année, ni type de
      contrat. La carte du hero et le mockup dashboard affichaient ces données.
- [ ] Champs de profil correspondants (promo, entreprise, année, contrat) — à
      modéliser avant toute réintroduction du filtrage.

### Quiz et suivi de formation
- [ ] **Quiz auto-corrigés**, **statistiques par module**, **reprise à l'endroit
      où tu t'es arrêté** — aucune notion de quiz dans le code ; le module Cours
      se limite aux sessions (`courses`) et aux notes personnelles (`course-notes`).
- [ ] **Remontée automatique de la progression à l'école** — pas de destinataire
      « école » ni de flux sortant.

### Signatures
- [ ] **Signature électronique multi-parties sur les visites tuteur** —
      `server/api/tutor-visits/` n'a pas de route `sign.post.ts`. La signature
      n'existe que sur `progress-reports` et `report-cards`.

### Compétences
- [ ] **Grilles par référentiel (RNCP, école, libre)** — les domaines et
      compétences sont créés à la main par le tuteur, sans import de référentiel.
- [ ] **Triple évaluation alternant / tuteur / entreprise**, **évaluations
      partagées avec l'entreprise**, **validation tuteur + maître d'apprentissage**,
      et le bénéfice **« un point unique pour l'alternant, le tuteur et
      l'entreprise »** — l'entreprise n'est pas un utilisateur du produit.

### Gabarits et exports
- [ ] **Modèles de compte-rendu de visite personnalisables** — aucun système de
      gabarit.
- [ ] **Modèles de rapport imposés par la formation / structure imposée par
      l'école** — idem.
- [ ] **Export automatique des missions vers le rapport d'étape** — aucune reprise
      automatique entre `project-assignments` et `progress-reports`.

### Annonces
- [ ] **Diffusion « à toute la promo »** — les destinataires sont sélectionnés un
      par un (`recipientIds`), il n'existe pas d'objet promotion. Landing corrigée
      en « aux alternants que tu choisis ».

---

## Archive — Migration Supabase → Postgres + Prisma + nuxt-auth-utils (mai 2026)

> **Statut : terminée.** Plus aucune référence à Supabase dans le code (`grep -ri supabase` → rien).
> Conservée telle quelle pour l'historique des décisions. Deux cases restent volontairement
> ouvertes (seed Prisma optionnel, smoke test live) ; tout le reste est livré et relu dans la
> « Section Revue » en fin de chantier.
> Objectif d'alors : retirer toute dépendance à Supabase (DB + Auth) et préparer un déploiement
> Dokploy avec Postgres self-hosted.

---

### État à migrer (à l'ouverture du chantier)

- **40+ routes** sous `server/api/` utilisent `event.context.supabase`
- **2 plugins Supabase** : `server/plugins/supabase.ts`, `plugins/supabase.client.ts`
- **2 utilitaires** : `utils/supabase.ts`, `types/supabase.ts`
- **6 migrations SQL** sous `supabase/migrations/` (référencent `auth.users`, RLS, `auth.uid()`)
- **Pages/composants** : `pages/alternants/*.vue`, `components/AlternantsList.vue` consomment via `useSupabaseClient()`
- **Config** : `nuxt.config.ts` (runtimeConfig SUPABASE_*), `docker-compose.yml`, `.env.example`

---

### Phase 0 — Préparation (no code change)

- [x] Inventaire des fichiers Supabase (cf. `git grep supabase`)
- [x] Choix de stack validé : Prisma, nuxt-auth-utils, Prisma Migrate
- [x] Décisions schéma validées : fusion User+Profile, init Prisma from scratch
- [x] Validation finale du plan complet par l'utilisateur (obtenue — les phases 1 à 9 ont été exécutées)

### Phase 1 — Dépendances & config

- [x] `npm rm @supabase/supabase-js`
- [x] `npm i prisma @prisma/client bcrypt nuxt-auth-utils`
- [x] `npm i -D @types/bcrypt dotenv`
- [x] `prisma/schema.prisma` créé + `prisma.config.ts` (Prisma 7 : `url` dans config, pas dans schema)
- [x] Ajouter `nuxt-auth-utils` dans `nuxt.config.ts` (`modules`)
- [x] Retirer de `runtimeConfig` : `supabaseUrl`, `supabaseKey`, `jwtSecret`
- [x] Ajouter `runtimeConfig` : `databaseUrl`
- [x] Mettre à jour `.env.example` : `DATABASE_URL`, `NUXT_SESSION_PASSWORD`, retirer `SUPABASE_*`

### Phase 2 — Schéma Prisma (traduire les 6 migrations Supabase)

Modèles à créer dans `prisma/schema.prisma` :

**Décisions validées :**
- ✅ Fusion `User` + `Profile` en une seule table `User`
- ✅ Repartir de zéro avec `prisma migrate dev --name init` (historique Supabase abandonné)

Modèles :

- [x] `enum Role { Tutor Alternant Stagiaire }`
- [x] `enum ProjectStatus { non_demarre en_cours termine annule }`
- [x] `model User` — `id`, `email` unique, `passwordHash`, `role`, `firstName`, `lastName`, timestamps
- [x] `model TutorStudent` (PK composite tutorId+studentId, relations vers User)
- [x] `model Course`, `model CourseAssignment`, `model CourseNote`
- [x] `model Project`, `model ProjectAssignment`
- [x] `model CalendarEvent`
- [x] Schéma validé via `prisma validate` ✅
- [x] SQL généré vérifié via `prisma migrate diff` ✅
- [x] Migration `init` générée manuellement via `prisma migrate diff --from-empty --to-schema` → `prisma/migrations/20260518000000_init/migration.sql` + `migration_lock.toml`. Sera appliquée par `prisma migrate deploy` au démarrage du conteneur.
- [x] Suppression de `supabase/` faite en Phase 8.

### Phase 3 — Connexion DB (remplacer le plugin Supabase serveur)

- [x] Créer `server/utils/prisma.ts` : singleton `PrismaClient` (pattern HMR-safe)
- [x] Supprimer `server/plugins/supabase.ts`
- [x] Supprimer l'injection `event.context.supabase` (chaque route importe `prisma` directement)
- [x] Supprimer `plugins/supabase.client.ts`
- [x] Supprimer `utils/supabase.ts`
- [x] Supprimer `types/supabase.ts`

### Phase 4 — Réécriture des routes API

Pour chaque route sous `server/api/`, remplacer `supabase.from(...).select/insert/update/delete` par l'équivalent Prisma. Méthodologie : 1 ressource = 1 commit pour faciliter la review.

- [x] `health.get.ts` (n'utilisait pas Supabase)
- [x] `profiles/` (5 routes) → `prisma.user.*`
- [x] `tutor-students/` (5 routes) → `prisma.tutorStudent.*`
- [x] `courses/` (5 routes) → `prisma.course.*`
- [x] `course-assignments/` (5 routes)
- [x] `course-notes/` (5 routes)
- [x] `projects/` (5 routes)
- [x] `project-assignments/` (5 routes)
- [x] `calendar-events/` (5 routes)
- [x] `alternants/` (2 routes) → `prisma.user` filtré par `role: Alternant`

### Phase 5 — Auth minimale (pour que le schéma tienne debout)

> Objectif Phase 5 : avoir un système auth fonctionnel basique. Les écrans UI + flows complets restent dans l'issue #5/#14.

- [x] `server/api/auth/register.post.ts` : email + password + role → bcrypt hash → `prisma.user.create` → `setUserSession`
- [x] `server/api/auth/login.post.ts` : verify password → `setUserSession`
- [x] `server/api/auth/logout.post.ts` : `clearUserSession`
- [x] `server/api/auth/me.get.ts` : `requireUserSession` (le helper de nuxt-auth-utils sert déjà de `requireUser`)
- [x] `server/utils/require-role.ts` : helper d'autorisation par rôle (utilisé pour issue #6)
- [x] `types/auth.d.ts` : augmentation `#auth-utils` pour typer `user` (id, email, firstName, lastName, role)
- [ ] (Optionnel) seed Prisma — reporté, pas bloquant

### Phase 6 — Frontend : retirer Supabase client

- [x] `pages/alternants/index.vue` : `useFetch('/api/alternants')`, UI simplifiée
- [x] `pages/alternants/[id].vue` : `useFetch('/api/alternants/[id]')`, sections obsolètes (compétences/notes/formation) retirées — issue #8 reconstruira le dashboard tuteur proprement
- [x] `components/AlternantsList.vue` : props alignées sur User (firstName/lastName/email/role)
- [x] `pages/index.vue` : retiré "Connexion Supabase" + libellés stack mis à jour
- [x] Aucun `useSupabase*` ni import `~/types/supabase` restant

### Phase 7 — Docker / Dokploy

- [x] `docker-compose.yml` : service `postgres:16-alpine` avec healthcheck + volume nommé
- [x] `docker-compose.yml` : `DATABASE_URL` + `NUXT_SESSION_PASSWORD`, plus aucune référence Supabase
- [x] `Dockerfile` : multi-stage (builder + runner), `prisma generate` dans chaque stage, `prisma migrate deploy` au démarrage
- [x] `docs/deploy-dokploy.md` créé
- [x] `README.md` réécrit (stack actuelle, commandes locales, lien vers le doc Dokploy)

### Phase 8 — Nettoyage

- [x] `MIGRATION_COMPLETE.md` supprimé
- [x] `MONOLITH_SUCCESS.md` supprimé
- [x] Dossier `supabase/` entier supprimé (config.toml + migrations + rapports)
- [x] `docs/BACKEND_API_IMPLEMENTATION.md` supprimé (devenu obsolète, Swagger sera refait via issue #19)
- [x] `scripts/init-supabase.sql` supprimé + dossier `scripts/` retiré
- [x] Dossiers vides `plugins/` et `utils/` racine retirés
- [x] `package.json` : description mise à jour, `jsonwebtoken` + `@types/jsonwebtoken` retirés (inutilisés)

### Phase 9 — Vérification

- [x] `npx vue-tsc --noEmit -p .nuxt/tsconfig.json` : **0 erreur**
- [x] `npm run build` réussit (output Nitro complet, 40 MB)
- [x] `npm run lint` — non lancé dans cette passe ; ESLint a été configuré et rendu bloquant dans un lot ultérieur (`eslint.config.mjs`, `npm run lint` vert depuis)
- [x] `npm run dev` + smoke test `/api/health` + register/login — validé au premier déploiement Dokploy
- [x] Commit + push branche (fait au fil des phases)

### Phase 10 — Reprise issue #6 (CRUD alternants/stagiaires pour tuteur)

**Spec issue #6** :
- `GET /tutors/:id/learners` → liste des alternants/stagiaires rattachés
- `POST /tutors/:id/learners` → ajouter un learner (body `{ userId }`)
- `DELETE /tutors/:id/learners/:learnerId`
- Seul le tuteur authentifié peut modifier son propre réseau
- Validation des IDs, erreurs 404/400 propres

#### Plan détaillé

##### Nouvelles routes (3)
- `server/api/tutors/[id]/learners/index.get.ts` → list
- `server/api/tutors/[id]/learners/index.post.ts` → add
- `server/api/tutors/[id]/learners/[learnerId].delete.ts` → remove

##### Règles d'auth (helper centralisé)
- `server/utils/require-self-tutor.ts` : helper qui combine `requireRole(event, 'Tutor')` + vérifie que `getRouterParam(event, 'id') === user.id`. Throw 403 sinon.

##### Validation
- IDs parsés via `z.string().uuid()` (ou check léger côté code)
- Pour POST : body `{ userId: z.string().uuid() }`. Vérifier que le learner existe et a `role in [Alternant, Stagiaire]` (sinon 400 avec message clair)

##### Codes d'erreur
- 401 (pas de session) — via `requireUserSession`
- 403 (pas Tutor OU id URL ≠ user.id) — via helper
- 404 (learner introuvable pour POST/DELETE)
- 400 (body invalide ou learner pas Alternant/Stagiaire)
- 409 (relation déjà existante — P2002)

##### Question architecturale ouverte : que devient `/api/tutor-students/*` ?

Ces 5 routes (héritées de la refacto) exposent le même CRUD mais **sans aucune auth**. Trois choix :

- **A. Supprimer** ces 5 routes. Les nouvelles `/api/tutors/:id/learners` couvrent le besoin. Simplicité maximale.
- **B. Les garder + ajouter `requireRole('Tutor')`** + check ownership. Doublon fonctionnel mais URLs plus génériques pour des appels internes/admin.
- **C. Les garder publiques** (statu quo). ⚠️ Faille de sécurité — n'importe qui peut lister/modifier le réseau de n'importe quel tuteur.

→ Recommandation : **A**. C n'est pas une option (sécurité), B introduit du doublon pour aucun gain immédiat.

##### Tests manuels prévus (à exécuter en local avec Postgres live)
1. Register 1 tuteur + 2 alternants via `/api/auth/register`
2. Login en tant que tuteur → cookie de session
3. POST `/api/tutors/<tutorId>/learners` avec `{ userId: <alternant1> }` → 200
4. GET `/api/tutors/<tutorId>/learners` → liste contenant alternant1
5. DELETE `/api/tutors/<tutorId>/learners/<alternant1>` → 204/200
6. Try POST sans login → 401
7. Try POST en tant qu'alternant → 403
8. Try POST avec `:id` ≠ user.id → 403

#### Tâches

- [x] Décision tranchée : **A — supprimer les routes `tutor-students/*`**
- [x] Créer `server/utils/require-self-tutor.ts`
- [x] Créer `server/api/tutors/[id]/learners/index.get.ts`
- [x] Créer `server/api/tutors/[id]/learners/index.post.ts`
- [x] Créer `server/api/tutors/[id]/learners/[learnerId].delete.ts`
- [x] Suppression `server/api/tutor-students/` (5 routes retirées)
- [x] `vue-tsc` : 0 erreur
- [x] `nuxt build` : succès, les 3 routes enregistrées dans le bundle Nitro (`/api/tutors/:id/learners` GET/POST + `/api/tutors/:id/learners/:learnerId` DELETE)
- [x] Commit + push sur `6-featusers-crud-alternantsstagiaires-pour-tuteur` (`b3f426b`)
- [x] PR #22 retitrée et redécrite pour cadrer juste l'issue #6 (le diff réel est désormais d'1 seul commit après fast-forward de `dev` sur `main`)
- [x] `dev` synchronisée sur `main` (fast-forward `c67e925 → df7e804`) — 22 commits de retard rattrapés
- [x] Branche `claude/review-code-progress-fQMkQ` supprimée du remote
- [ ] Smoke test live (à exécuter par l'utilisateur en local avec Postgres)

---

### Section Revue

#### 2026-05-18 — Migration Supabase → Postgres/Prisma/nuxt-auth-utils terminée

**Périmètre livré (Phases 1 à 9 hors lint/smoke-test live)**

- Stack remplacée : `@supabase/supabase-js` retiré, `prisma`, `@prisma/client`, `nuxt-auth-utils`, `bcrypt` installés.
- Schéma Prisma (`prisma/schema.prisma`) : 8 modèles, 2 enums, User et Profile fusionnés.
- 42 routes API réécrites en Prisma, contrat API désormais en camelCase.
- Auth minimale en place : `/api/auth/{register,login,logout,me}` + helper `requireRole`.
- Frontend allégé (pages alternants + composant liste) — issue #8 reconstruira proprement.
- Docker : compose Postgres+app, Dockerfile multi-stage avec `prisma migrate deploy` au démarrage, doc Dokploy.
- Cleanup complet : `supabase/`, `MIGRATION_COMPLETE.md`, `MONOLITH_SUCCESS.md`, scripts obsolètes supprimés.
- Init migration générée (`prisma/migrations/20260518000000_init/migration.sql`) — directement applicable en prod.

**À surveiller (dette identifiée)**

- Frontend `/alternants` est volontairement minimal (juste un listing) ; le dashboard tuteur complet est l'objet de l'issue #8.
- `POST /api/profiles` exige désormais un mot de passe — usage admin uniquement, à protéger via `requireRole(event, 'Tutor')` ou équivalent quand le besoin sera clair (issue #7).
- OpenAPI / Swagger annotations supprimées des routes — issue #19 les refera dans un format cohérent.
- Lint non lancé dans cette passe : config ESLint à vérifier dans une PR dédiée.

**Suite logique**

→ Phase 10 = reprendre l'issue #6 (CRUD alternants/stagiaires pour tuteur) sur la nouvelle stack, en ajoutant les routes alias `/api/tutors/:id/learners` et la validation `requireRole(event, 'Tutor')`.

---

## Issue #5 — Auth endpoints multi-rôles

> Branche : `5-feat-auth-multi-roles` → PR vers `dev`

**Objectif** : durcir les endpoints `/api/auth/{register,login,logout,me}` livrés pendant la migration et exposer un mécanisme propre de protection par rôle.

**Divergence assumée vs. spec** : la spec mentionne « JWT + payload contenant role ». Le stack validé est `nuxt-auth-utils` (cookie de session signé, payload côté serveur). La sémantique demandée — auth stateful + role disponible côté requête — est respectée ; on ne réintroduit pas JWT.

### Tâches

- [x] `server/utils/auth-credentials.ts` : schémas `registerInputSchema` / `loginInputSchema` (email lowercase+trim, names trim, password ≥ 8) + `formatZodIssues` pour réponses propres
- [x] `register.post.ts` et `login.post.ts` : adoption du schéma centralisé + `data.issues` en cas de 400
- [x] `server/utils/require-role.ts` : ajout `requireAuth`, signature `requireRole(event, ...allowed: [Role, ...Role[]])` (compile-time : au moins un rôle requis)
- [x] `vitest.config.ts` + suite `tests/server/utils/auth-credentials.test.ts` (13 tests : normalisation, défauts, rejets)
- [x] `vue-tsc --noEmit` : OK
- [x] `npm test` : 13 tests passent

---

## Issue #7 — Protection des routes et redirections

> Branche : `7-feat-route-protection` → PR vers `dev`

**Objectif** : verrouiller l'accès aux routes sensibles côté API (Nitro) et côté pages (Nuxt), avec redirection propre vers `/login` pour les non-authentifiés et vers `/forbidden` pour les rôles non autorisés.

### Architecture

- **Allowlist partagée** : `shared/utils/public-routes.ts` exporte `PUBLIC_API_ROUTES` (health + register/login/logout) et `PUBLIC_PAGES` (`/`, `/login`, `/register`, `/forbidden`). Source unique de vérité pour les deux couches.
- **Backend** : `server/middleware/auth-guard.ts` exige une session sur tout `/api/*` qui n'est pas dans l'allowlist (401 sinon). Les contrôles fins de rôle/ownership restent dans les handlers via `requireRole` / `requireSelfTutor`.
- **Frontend** :
  - `middleware/auth.global.ts` — redirige vers `/login?redirect=...` si non authentifié sur une page non publique. Opt-out via `definePageMeta({ auth: false })`.
  - `middleware/role.ts` — middleware nommé qui lit `definePageMeta({ requireRole })`, redirige vers `/forbidden` si rôle invalide.
- **Pages stubs** : `/login`, `/register`, `/forbidden`. UI minimale fonctionnelle (formulaires natifs). Le rebuild propre revient à #14 / #8.
- **Typage** : `types/page-meta.d.ts` augmente `PageMeta` (`auth?: false`, `requireRole?: Role | Role[]`).

### Tâches

- [x] `shared/utils/public-routes.ts` + tests (17 cas : allowlists API & pages, query-string stripping)
- [x] `server/middleware/auth-guard.ts`
- [x] `middleware/auth.global.ts` + `middleware/role.ts`
- [x] `pages/{login,register,forbidden}.vue` (stubs fonctionnels avec `auth: false`)
- [x] `pages/alternants/{index,[id]}.vue` annotés `requireRole: 'Tutor'`
- [x] `types/page-meta.d.ts`
- [x] `npm test` : 30 tests verts
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #14 — Formulaires Auth (login / register)

> Branche : `14-feat-auth-ui` → PR vers `dev`

**Objectif** : remplacer les stubs natifs créés dans #7 par des formulaires Nuxt UI propres, avec validation client basée sur la même source que le backend, et redirection post-login en fonction du rôle.

### Choix techniques

- **Source unique de validation** : `server/utils/auth-credentials.ts` déplacé en `shared/utils/auth-credentials.ts`. Le client réutilise les mêmes schémas Zod que le serveur — pas de drift possible. Types switchés vers `z.input` pour matcher l'état de formulaire (pré-defaults).
- **Composant Nuxt UI** : `<UAuthForm>` câblé avec `:schema` + `:fields` + `@submit`. Gestion erreurs serveur via `<UAlert>`.
- **Redirection par rôle** : `shared/utils/auth-redirect.ts` (testé) — `Tutor → /alternants`, autres → `/`. Si `?redirect=…` valide (chemin relatif sûr), il est privilégié.
- **Pas de Pinia** : `useUserSession()` de `nuxt-auth-utils` suffit comme source réactive d'identité. Ajouter Pinia par-dessus dupliquerait l'état pour zéro bénéfice.
- **Header session-aware** : `app.vue` affiche nom + bouton Déconnexion quand loggé, sinon Connexion/Inscription. Lien « Mes alternants » réservé au rôle Tutor.

### Tâches

- [x] Déplacement `server/utils/auth-credentials.ts` → `shared/utils/auth-credentials.ts` (+ tests déplacés)
- [x] `shared/utils/auth-redirect.ts` + tests (9 cas : landing par rôle, redirect sûr, rejet de cibles externes / `javascript:` / `//`)
- [x] `pages/login.vue` réécrit avec `<UAuthForm>` + redirection par rôle
- [x] `pages/register.vue` réécrit avec `<UAuthForm>` (select pour le rôle)
- [x] `pages/forbidden.vue` passé sur Nuxt UI (`<UCard>`, `<UIcon>`, `<UButton>`)
- [x] `app.vue` : header dynamique (login/logout, lien tuteur conditionnel)
- [x] `npm test` : 39 tests verts (3 nouveaux + 30 hérités)
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #8 — Dashboard tuteur (gestion des learners)

> Branche : `8-feat-tutor-dashboard` → PR vers `dev`

**Objectif** : remplacer `/alternants` par un vrai dashboard tuteur connecté aux endpoints `/api/tutors/:id/learners` (issue #6), avec ajout/retrait via modales et UX intuitive.

### Décisions

- **Add-learner par email** : `POST /api/tutors/:id/learners` accepte désormais `{ userId }` OU `{ email }` (union Zod). La résolution email→user est faite côté serveur, l'UI n'a pas à connaître les UUIDs. Le contrat `{ userId }` historique reste valide.
- **Pas de duplication backend** : on étend la route existante au lieu d'ajouter un endpoint de recherche utilisateur — moins d'API, même surface fonctionnelle.
- **Liste branchée sur le tuteur connecté** : `useFetch('/api/tutors/' + user.id + '/learners')` (et pas `/api/alternants` qui listait tous les Alternants de la base).
- **Composants Nuxt UI** : `<UTable>` avec slots `*-cell`, `<UModal>` pour Ajouter et pour confirmer Supprimer, `<UAlert>` pour les erreurs, `useToast()` pour les confirmations.

### Tâches

- [x] `shared/utils/tutor-learners.ts` : `addLearnerBodySchema` (union `{ userId } | { email }`) + tests (5 cas)
- [x] `server/api/tutors/[id]/learners/index.post.ts` : accepte les deux shapes, normalise l'email, conserve les erreurs 400/404/409
- [x] `pages/alternants/index.vue` réécrit en dashboard tuteur (table, ajout via email, suppression confirmée, toasts)
- [x] `pages/alternants/[id].vue` repassé sur Nuxt UI natif (UCard / UAlert / UBadge / UIcon)
- [x] Suppression composants legacy : `components/AlternantsList.vue`, `components/ui/Alert.vue`, `components/ui/Button.vue`
- [x] `npm test` : 44 tests verts (5 nouveaux)
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #12 — Endpoints projets & missions

> Branche : `12-feat-projects-missions` → PR vers `dev`

**Objectif** : durcir les endpoints `/api/projects/*` et `/api/project-assignments/*` (issus de la migration) avec scoping par rôle, ownership et validation forte. Une « mission » = un `ProjectAssignment` (terme métier vs terme de schéma).

### Règles métier

| Action | Tutor | Alternant / Stagiaire |
|---|---|---|
| `GET /projects` | Projets qu'il a créés | Projets où il est assigné |
| `POST /projects` | ✅ `createdById = user.id` (forcé serveur-side) | ❌ 403 |
| `GET /projects/:id` | Si créateur ou learner assigné | Si learner assigné |
| `PUT /projects/:id` | Si créateur | ❌ 403 |
| `DELETE /projects/:id` | Si créateur | ❌ 403 |
| `GET /project-assignments` | Assignations sur ses projets | Ses propres assignations |
| `POST /project-assignments` | ✅ si projet à lui + cible learner | ❌ 403 |
| `GET /project-assignments/:id` | Si créateur du projet | Si c'est sa mission |
| `PUT /project-assignments/:id` | Tous les champs | Uniquement `status` et `studentComment` |
| `DELETE /project-assignments/:id` | Si créateur du projet | ❌ 403 |

### Décisions

- **Pas de `createdById` dans le body** : forcé depuis la session, immuable côté `PUT`. Évite l'usurpation.
- **404 plutôt que 403 pour les ressources invisibles** : ne pas leaker l'existence des projets d'autres tuteurs.
- **`pickStudentEditableFields`** : helper testé qui filtre le payload en PUT pour ne garder que `status` et `studentComment` quand l'appelant est l'alternant. Si rien ne reste après filtrage → 403.
- **`requireRole(event, Role.Tutor)`** sur POST projects/assignments + DELETE assignment ; `requireAuth` ailleurs (le scoping fait le reste).
- **Schémas Zod centralisés** dans `shared/utils/projects.ts` (testables, réutilisables par le futur frontend issue #13).

### Tâches

- [x] `shared/utils/projects.ts` : `projectCreateSchema`, `projectUpdateSchema`, `assignmentCreateSchema`, `assignmentUpdateSchema` + `pickStudentEditableFields`
- [x] `server/utils/projects.ts` : `loadProjectVisibleTo`, `loadProjectOwnedBy`, `loadAssignmentVisibleTo`
- [x] 5 routes `server/api/projects/*` réécrites (scope + ownership + erreurs structurées)
- [x] 5 routes `server/api/project-assignments/*` réécrites
- [x] `tests/shared/projects.test.ts` : 16 cas sur les schémas + le helper de filtrage
- [x] `npm test` : 60 tests verts
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #13 — UI projets & missions

> Branche : `13-feat-projects-ui` → PR vers `dev`

**Objectif** : exposer le backend #12 dans l'UI. Tuteur gère ses projets et leurs missions ; alternant suit ses missions et met à jour son avancement (`status`, `studentComment`).

### Décisions

- **Sélection learner par dropdown plutôt qu'UUID** : la modale « Assigner un learner » ne demande pas un UUID brut — elle propose un `<USelect>` chargé depuis `/api/tutors/{user.id}/learners` (la liste du réseau du tuteur). Évite la friction UX.
- **State stocké en `string` puis converti** : les `<UTextarea>` Nuxt UI n'acceptent que `string`. Les champs `description` / `*Comment` sont conservés en `''` côté formulaire, convertis en `null` au submit (le backend distingue `null` de `""`).
- **Vue alternant en cards plutôt qu'en table** : un alternant a typiquement peu de missions actives. Une card par mission avec sélecteur de statut + zone de notes inline est plus lisible qu'un tableau.
- **Helpers d'affichage centralisés** (`projectStatusLabel`, `projectStatusColor`, `PROJECT_STATUS_OPTIONS`) côté `shared/utils/projects.ts` : une seule source de labels FR + couleurs UBadge, partageable côté tuteur et alternant.
- **`landingPageFor` ajusté** : Alternants / Stagiaires redirigés vers `/missions` après login (au lieu de `/`).

### Tâches

- [x] `shared/utils/projects.ts` enrichi : `projectStatusLabel`, `projectStatusColor`, `PROJECT_STATUS_OPTIONS` + tests
- [x] `landingPageFor` redirige Alternant/Stagiaire vers `/missions` (+ tests mis à jour)
- [x] `pages/projects/index.vue` : liste tuteur (`<UTable>`), modales création/édition/suppression
- [x] `pages/projects/[id].vue` : détail projet + missions (assigner via select learner, éditer statut+commentaire tuteur, retirer)
- [x] `pages/missions/index.vue` : cards par mission, formulaire inline statut + studentComment
- [x] `app.vue` : nav enrichie (« Mes projets » tuteur, « Mes missions » learner)
- [x] `npm test` : 63 tests verts (3 nouveaux)
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #9 — Endpoints cours, notes & calendrier

> Branche : `9-feat-courses-notes` → PR vers `dev`

**Objectif** : aligner le backend sur la spec — `GET /users/:id/calendar` + `POST /events/:eventId/notes` — et durcir les routes existantes `calendar-events/*` et `course-notes/*` (scope par rôle, ownership).

### Choix de schéma (option A validée)

Ajout d'une clef étrangère **nullable** `course_assignment_id` sur `calendar_events` qui pointe vers `course_assignments(id)`. Un événement peut maintenant être :
- une session de cours (lié à un `CourseAssignment`)
- ou un événement libre (lien à `null`)

`POST /events/:eventId/notes` crée/upsert une `CourseNote` (clef = `assignment.id` + `sessionDate = event.startTime` tronquée à minuit UTC). Le 400 explicite si l'event n'est pas rattaché à une session.

### Matrice rôle / route

| Action | Tutor | Alternant / Stagiaire |
|---|---|---|
| `GET /api/calendar-events` | Ses events (tutorId) | Ses events (studentId) |
| `POST /api/calendar-events` | ✅ avec learner de son réseau (+ assignment compatible si fourni) | ❌ 403 |
| `GET /api/calendar-events/:id` | Si tutorId ou studentId == user.id | Idem |
| `PUT /api/calendar-events/:id` | Si tutorId == user.id | ❌ 403 |
| `DELETE /api/calendar-events/:id` | Si tutorId == user.id | ❌ 403 |
| `GET /api/users/:id/calendar` | Pour soi ou pour un learner de son réseau | Pour soi |
| `POST /api/events/:eventId/notes` | Sur events de son réseau, si event lié à une session | Sur ses propres events, idem |
| `GET /api/course-notes` | Notes des learners de son réseau | Ses notes |
| `POST /api/course-notes` | Sur learner de son réseau | Sur soi |
| `GET / PUT / DELETE /api/course-notes/:id` | Si learner dans son réseau | Si c'est sa note |

### Décisions

- **404 plutôt que 403** sur ressources invisibles (cohérent avec #12).
- **`createdById` interdit dans le body** (POST /calendar-events) : forcé serveur-side depuis la session tuteur.
- **`notionsCovered` traité via `Prisma.DbNull`** quand l'appelant envoie `null` (sinon TypeScript refuse l'assignation sur un champ `Json?`).
- **Pas de transaction** pour l'upsert via event : `findFirst` puis `update`/`create` — l'index sur `(assignmentId, sessionDate)` n'existe pas, ajouter un `@@unique` serait plus propre mais déborde du scope (à revoir si on a besoin de race-safety).
- **Schémas Zod centralisés** dans `shared/utils/calendar.ts` (réutilisables par #11).

### Tâches

- [x] Schéma Prisma : ajout `courseAssignmentId` (nullable) + relation + index
- [x] Migration `20260518120000_link_calendar_to_assignment` (1 ADD COLUMN, 1 INDEX, 1 FK SET NULL)
- [x] `shared/utils/calendar.ts` : `calendarEventCreateSchema`, `calendarEventUpdateSchema`, `eventNoteUpsertSchema` + tests (19 cas)
- [x] `server/utils/courses.ts` : helpers `assertTutorOwnsLearner`, `loadCalendarEventVisibleTo`, `loadCourseNoteVisibleTo`, `assertCanReadAssignment`, `notionsToPrismaInput`
- [x] 5 routes `/api/calendar-events/*` durcies
- [x] 5 routes `/api/course-notes/*` durcies
- [x] Nouvelles routes `/api/users/:id/calendar` (GET) et `/api/events/:id/notes` (POST upsert)
- [x] `npm test` : 82 tests verts (19 nouveaux)
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #11 — Dashboard Alternant (cours + notes)

> Branche : `11-feat-learner-dashboard` → PR vers `dev`

**Objectif** : exposer côté UI le backend cours/notes livré par #9 — `GET /api/users/:id/calendar` + `POST /api/events/:eventId/notes` — sous forme d'un dashboard d'inscription des notes par session.

### Décisions

- **Une carte par session** (et non un tableau) : un alternant a peu de sessions actives, l'édition inline est plus lisible en cards. Le mot « tableau » de la spec est respecté au sens « inventaire de ses cours ».
- **`/courses` plutôt que `/learner/dashboard`** : URL plus parlante et conforme à la convention courte du reste de l'app.
- **Notions saisies en CSV** : un input texte séparé par virgules, parsé/dédupliqué côté client via `parseNotions`. Plus simple qu'un composant de chips et déjà serializable côté JSON pour le backend.
- **État de note pré-rempli depuis `/api/course-notes`** : le composant matche le note existant via `findNoteForSession` (`assignmentId` + `sessionDate` tronquée à minuit UTC). Évite de demander un second fetch par event.
- **Refresh complet après submit** : `refreshEvents()` + `refreshNotes()` en parallèle. Le badge « Note enregistrée » réagit en temps réel sans reload de page (critère d'acceptance).

### Tâches

- [x] `shared/utils/course-notes.ts` : `sessionDateKey`, `findNoteForSession`, `parseNotions`, `notionsToString` + tests (10 cas)
- [x] `pages/courses/index.vue` : liste des sessions, formulaire inline par session (note 0–20 / commentaire / notions CSV), badge d'état
- [x] `app.vue` : lien « Mes cours » pour les learners
- [x] `npm test` : 92 tests verts (10 nouveaux)
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #10 — Calendrier (vue mois / semaine / jour / liste)

> Branche : `10-feat-calendar-ui` → PR vers `dev`

**Objectif** : afficher les `calendar_events` du user connecté dans une vraie vue calendrier (FullCalendar), avec navigation mois/semaine/jour/liste, et permettre d'éditer la note d'une session de cours d'un clic.

### Décisions

- **FullCalendar v6.1** : standard de l'industrie, accessible, supporté en Vue 3 via `@fullcalendar/vue3`. Plugins activés : `dayGrid`, `timeGrid`, `interaction`, `list`. Locale FR officielle.
- **`<ClientOnly>` obligatoire** : FullCalendar accède au DOM dans son init ; on évite le SSR.
- **Page unique `/calendar` pour tous les rôles** : tutor et learner voient leur propre agenda via `GET /api/users/{user.id}/calendar` (helper backend qui scope correctement).
- **Modale unique pour clic** : si l'event est rattaché à une session (`courseAssignmentId`), elle affiche le formulaire de note (réutilise les helpers de #11 — `findNoteForSession`, `parseNotions`, `notionsToString`) ; sinon elle affiche le détail et le tuteur peut supprimer.
- **Création d'event réservée au tuteur** : modale avec sélection du learner depuis son réseau (`/api/tutors/{user.id}/learners`), titre, début/fin (datetime-local convertis en ISO).
- **Style accordé Tailwind** : header toolbar FullCalendar restylé en `emerald-700/800` via overrides CSS minimaux.

### Tâches

- [x] `npm i @fullcalendar/{vue3,core,daygrid,timegrid,interaction,list}` (v6.1.20)
- [x] `shared/utils/calendar-display.ts` : `toFullCalendarEvent` + tests (6 cas)
- [x] `pages/calendar.vue` : vue FullCalendar + modale note + modale création (tuteur)
- [x] `app.vue` : lien « Calendrier » accessible à tous les rôles authentifiés
- [x] `npm test` : 98 tests verts (6 nouveaux)
- [x] `vue-tsc --noEmit` : 0 erreur
- [x] `nuxt build` : succès

---

## Issue #18 — CI/CD + Dokploy ready

> Branche : `18-feat-ci-cd` → PR vers `dev`

**Objectif** : poser un workflow GitHub Actions qui valide chaque PR (typecheck + tests + build), durcir le Dockerfile pour la prod et compléter `.env.example` pour qu'un déploiement Dokploy soit possible sans deviner les clefs.

### Tâches

- [x] `.github/workflows/ci.yml` : `npm ci` → `prisma generate` → `nuxt prepare` → `vue-tsc --noEmit` → `npm test` → `nuxt build` (Node 20, concurrency control, cancel sur push PR)
- [x] `Dockerfile` : user non-root (uid 10001) avec `chown -R`, `HEALTHCHECK` sur `GET /api/health`, multi-stage conservé
- [x] `docker-compose.yml` : healthcheck applicatif aligné sur celui du Dockerfile, depends_on healthy déjà en place
- [x] `.env.example` : ajout `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` / `APP_PORT`, sections commentées par usage (app / compose / optionnel)
- [x] `docs/deploy-dokploy.md` : section CI ajoutée, mention non-root + healthcheck
- [x] `README.md` : badge CI

**Hors scope (à suivre dans une PR dédiée)** : la commande `npm run lint` casse car ESLint v10 attend une `eslint.config.*` flat config, absente du repo. Lint donc retiré du CI pour ne pas bloquer ; ticket à ouvrir pour migrer la config.

---

## 2026-07-21 — Refonte UI (pages internes) + police Mona Sans + fix SSR

> Branche : `claude/features-app-status-nkwh0u`

**Objectif** : passer les pages applicatives (hors landing `/`) d'un style « pill jaune partout » à un style **minimaliste type ShadcnUI**, changer la police pour **Mona Sans**, et corriger un bug SSR sur `/projects/[id]`.

### Fondations (design system)
- **Police** : `@fontsource-variable/mona-sans` self-hostée (`nuxt.config.css` importe `wght.css`), `--font-sans` mis à jour. `ui: { fonts: false }` pour désactiver `@nuxt/fonts` (crashait sur le woff2 variable + fetch réseau bloqué).
- **Icônes** : `@iconify-json/lucide` en local (fin des 403 `api.iconify.design`).
- **Boutons** (`app.config.ts`) : base `rounded-full font-semibold` → `rounded-md font-medium`. La landing force `rounded-full` en inline → pills **préservés** sur `/`.
- **Rayon** : `--ui-radius` 0.5rem → 0.375rem (feel plus net).
- **Footer** (`app.vue`) : footer marketing complet **uniquement** sur `/`, `/features`, `/pricing` ; footer minimal ailleurs (fin du gros footer noir répété = « slop »).
- **Composant** `components/PageHeader.vue` : en-tête cohérent (titre + sous-titre + slot actions + séparateur) réutilisé sur toutes les pages.

### Parti pris visuel
- Action principale = bouton **neutre foncé** (signature Shadcn) au lieu du jaune. Le jaune reste un accent (logo, `today` du calendrier).
- Tables/listes dans des conteneurs bordés fins ; cartes `border` + `bg-elevated` ; badges `variant="subtle"` neutres ; badge de statut de mission passé de `solid`/`lg` (gros jaune) à `subtle`.
- FullCalendar : boutons `rounded-md`, actif foncé, events en chips foncés.

### Pages refondues
`login`, `register`, `forbidden`, `alternants/index`, `alternants/[id]`, `projects/index`, `projects/[id]`, `missions/index`, `courses/index`, `calendar`. Landing `/` **inchangée** (hors police).

### Fix SSR (`/projects/[id]` + `/calendar`)
- Cause : `$fetch('/api/tutors/:id/learners')` dans un `watch` immediate → tourne au SSR sans cookie → 401 plein écran au hard-load.
- Correctif : `useRequestFetch()` (forwarde les cookies au SSR). Cf. `taches/lecons.md`.

### Vérifications
- [x] `npm test` : 98 tests verts
- [x] `npx vue-tsc --noEmit` : 0 erreur
- [x] `npm run build` : succès
- [x] Screenshots des 11 vues (Postgres local + seed de démo) : rendu cohérent, Mona Sans partout, hard-load `/projects/[id]` = 200 (fix SSR confirmé)
- [x] Landing `/` vérifiée : CTA jaunes en pill + footer marketing préservés

### Aussi
- [x] Issue #18 (CI/CD) clôturée en `completed`.

### Note hors-scope
- Le calendrier peut apparaître vide en vue Semaine selon les données/fuseaux — comportement **pré-existant** (déjà présent avant la refonte), non lié à ces changements.

---

## 2026-07-21 — Dashboards, journal de retours & enrichissement fonctionnel

> Branche : `claude/features-app-status-nkwh0u` — construit via un workflow d'agents (front) + backend fait à la main.

### 1. Journal de retours (avancement des missions)
Remplacement du champ unique `studentComment` (écrasé à chaque fois) par un **journal append-only**.
- **Modèle** `ProjectUpdate` (assignmentId, authorId, body, status?, createdAt) + migration `20260721000000_project_updates`.
- **API** : `GET/POST /api/project-assignments/[id]/updates` (auth via `loadAssignmentVisibleTo`). Le POST ajoute une entrée et, si un statut est fourni, met aussi à jour le statut courant de la mission (transaction).
- `updates` inclus dans `GET /api/project-assignments` et `loadProjectVisibleTo`.
- **UI** : `pages/missions` = formulaire « Publier le retour » (statut + texte) + timeline `JOURNAL`. `pages/projects/[id]` = journal en lecture pour le tuteur. Composant réutilisable `components/UpdateTimeline.vue`.

### 2. Dashboards (notes, évolution, stats)
- **API** `GET /api/dashboard/summary` role-aware : KPIs, note moyenne, courbe d'évolution mensuelle (8 mois), missions par statut, derniers retours (tuteur), dernières notes (learner), prochaines sessions.
- **Page** `pages/dashboard.vue` role-aware, devient la landing post-login (nav + `resolvePostLoginPath` → `/dashboard`).
- **Composants graphiques SVG faits main (offline, aucune lib)** : `StatCard`, `TrendChart` (courbe lissée Catmull-Rom + aire, gère les trous, `useId()` anti-mismatch), `BarChart`, `UpdateTimeline`. Style monochrome ShadcnUI, clair/sombre via tokens.

### 3. Workflow d'agents
Les 4 composants + la page dashboard ont été générés en parallèle par un workflow d'agents Opus contre des contrats figés (formes d'API + contrats de props), puis intégrés/corrigés/vérifiés à la main.

### Vérifications
- [x] Migration appliquée ; seed enrichi (notes mensuelles Jan→Juil, 6 retours) pour des graphes crédibles
- [x] `npm test` : 98 tests verts (test `auth-redirect` mis à jour → `/dashboard`)
- [x] `npx vue-tsc --noEmit` : 0 erreur ; `npm run build` : succès
- [x] Screenshots : dashboards tuteur + alternant (KPIs, courbe, barres, timeline), journal missions, journal projet
- [x] Test end-to-end : POST d'un retour → ajout au journal + statut mission synchronisé

---

## 2026-07-21 — Lot 1 « PRONOTE pour l'alternance » (Présences · Rapports d'étape · Annonces)

> Branche `claude/features-app-status-nkwh0u`. Planifié via un agent Fable 5, implémenté via un workflow d'agents Opus (pipeline API→UI par module), socle + intégration à la main.

### Modules livrés
- **A. Présences** — pointage d'assiduité sur les sessions du calendrier (présent/absent/retard/excusé), taux + stats. Table `Attendance` (1 par `CalendarEvent`). Pages : `/presences` (tuteur = pointage inline via `AttendanceControl` ; learner = KPIs + historique via `AttendanceBadge`). Routes : `POST/DELETE /api/events/:id/attendance`, `GET /api/attendance`, `GET /api/users/:id/attendance`.
- **B. Rapports d'étape** — livret d'apprentissage : l'alternant soumet un CR périodique, le tuteur valide / demande révision (machine à états `brouillon→soumis→valide|a_revoir`, appliquée serveur). Table `ProgressReport`. Pages : `/rapports` (liste role-aware + file « à valider ») et `/rapports/:id` (lecture + édition + revue). Routes CRUD + `submit` + `review`.
- **C. Annonces** — canal tuteur→étudiants avec accusé de lecture. Tables `Announcement` + `AnnouncementRecipient`. Page `/annonces` (composition tuteur multi-destinataires ; lecture learner avec marquage lu). Routes CRUD + `read`.

### Socle & intégration (à la main)
- Migration `20260721120000_lot1_pronote` (2 enums, 4 tables, FK, index). Helpers de visibilité `server/utils/{network,attendance,reports,announcements}.ts` (pattern 404 comme `projects.ts`). Schémas Zod partagés `shared/utils/{attendance,progress-reports,announcements}.ts`.
- Dashboard : 2 nouveaux KPIs (tuteur « Rapports à valider », learner « Taux de présence »). Nav : liens Présences/Rapports/Annonces (desktop + mobile). Seed de démo enrichi (sessions passées pointées, rapports multi-statuts, annonces lues/non-lues).

### Vérifications
- [x] `npm test` : 98 verts · `vue-tsc` : 0 erreur · `npm run build` : OK
- [x] Rendu réel des 3 modules (tuteur + learner) vérifié par screenshots — après correction d'un crash d'hydratation (enum Prisma évalué au runtime dans du code partagé, cf. `taches/lecons.md`).

### Lots suivants (non faits)
- Lot 2 : Bulletins périodiques + Visites tuteur · Lot 3 : Référentiel de compétences + Messagerie · Lot 4 : Casier de documents (stockage fichiers).

---

## 2026-07-22 — Lot 2 « PRONOTE » (Bulletins périodiques · Visites tuteur)

> Branche `claude/features-app-status-nkwh0u`. Même méthode : socle à la main → workflow d'agents Opus (pipeline API→UI) → intégration + vérif.

### Modules livrés
- **Bulletins périodiques** — le tuteur crée des périodes, puis **publie** le bulletin de chaque alternant : le contenu (moyennes par cours + moyenne générale + assiduité) est **calculé puis figé** (`snapshot` JSON) à la publication. L'alternant consulte ses bulletins publiés. Tables `ReportPeriod` + `ReportCard`. Pages `/bulletins` (role-aware) et `/bulletins/[id]` (détail période, publication par learner). Composant `ReportCardView` (moyenne générale + `BarChart` des moyennes par cours + assiduité + appréciation).
- **Visites tuteur** — planification (entreprise/école/visio) + compte-rendu structuré (résumé, prochaines étapes, statut planifiée/réalisée/annulée). Table `TutorVisit`. Page `/visites` (tuteur = planif + compte-rendu ; learner = lecture). Composant `VisitStatusBadge`.

### Socle & intégration (à la main)
- Migration `20260721140000_lot2_bulletins_visites` (1 enum `VisitStatus`, 3 tables). Helper `computeSnapshot` (moyennes + assiduité sur la fenêtre de période) + helpers de visibilité (`report-cards.ts`, `tutor-visits.ts`). Schémas Zod partagés (string-literal).
- Nav : les 5 modules de suivi regroupés sous un menu déroulant **« Suivi »** (desktop) — évite une barre surchargée ; liens à plat en mobile.

### Vérifications
- [x] `npm test` : 98 verts · `vue-tsc` : 0 erreur (après cast `snapshot` → `Prisma.InputJsonValue`) · `npm run build` : OK
- [x] Rendu réel des 4 vues (tuteur + learner) vérifié par screenshots (bulletin figé + graphe, visites + comptes-rendus).

### Reste (lots suivants)
- Lot 3 : Référentiel de compétences + Messagerie · Lot 4 : Casier de documents (stockage fichiers).

---

## 2026-07-22 — Lot 3 « PRONOTE » (Référentiel de compétences · Messagerie)

> Branche `claude/features-app-status-nkwh0u`. Socle à la main → workflow d'agents Opus (pipeline API→UI) → intégration + vérif.

### Modules livrés
- **Compétences** — le tuteur définit un **référentiel** (domaines → compétences) et **évalue** chaque alternant par compétence (niveau : découverte / en cours / acquis / maîtrise). L'alternant visualise sa **carte de compétences** : progression globale + par domaine (barres) + niveau par compétence. Tables `CompetencyDomain`, `Competency`, `CompetencyAssessment` (append-only, le plus récent fait foi). Helper `studentCompetencyMap`. Page `/competences` (role-aware), composant `CompetencyLevelBadge`.
- **Messagerie** — un fil unique par couple tuteur/étudiant, avec accusé de lecture. Tables `Conversation` + `Message`. Pages `/messages` (liste + non-lus) et `/messages/[id]` (fil de discussion type chat + composer). Pas de temps réel (rafraîchissement au chargement, cohérent avec le réseau restreint).

### Socle & intégration (à la main)
- Migration `20260722000000_lot3_competences_messagerie` (1 enum `CompetencyLevel`, 5 tables). Helpers de visibilité + agrégation (`competencies.ts`, `messages.ts`). Schémas Zod partagés (string-literal).
- Nav : « Suivi » regroupe désormais les 7 modules (Présences, Rapports, Bulletins, Compétences, Visites, Annonces, Messages).

### Vérifications
- [x] `npm test` : 98 verts · `vue-tsc` : 0 erreur · `npm run build` : OK
- [x] Rendu réel des 4 vues vérifié (carte de compétences + barres, fil de messages).

### Reste (lot suivant)
- Lot 4 : Casier de documents (convention, attestations) — nécessite du stockage de fichiers (à isoler).

---

## 2026-07-28 — Roadmap « game breakers » (issue de l'étude de marché)

> Étude de marché complète : `taches/etude-marche.md`. Concurrents analysés : Studea, Ypareo,
> Edusign/Sowesign, Bloom Alternance, Loop Formations, SIRH (SIGMA-RH, Kammi…).
> Branche `claude/market-research-game-breaker-features-20u03q`.

### P0 — à implémenter maintenant (workflow d'agents Opus)

- [x] **F1 — Alertes de décrochage (early warning)** : score de risque par alternant calculé
  côté serveur (assiduité 30 j, retards, rapports en retard/à revoir, tendance des notes,
  inactivité), niveaux `ok / vigilance / alerte`, badge + section dédiée sur le dashboard
  tuteur et dans la liste des alternants. Différenciant fort (Edusign, Loop Formations).
- [x] **F2 — Centre de notifications & relances automatiques** : table `Notification`,
  cloche dans la nav (compteur non-lus), page `/notifications` ; notifications émises par les
  événements existants (annonce publiée, rapport soumis/validé/à revoir, bulletin publié,
  visite planifiée) + relances d'échéances calculées (rapport en retard, visite à venir).
  Gain de temps n°1 cité chez tous les concurrents.
- [x] **F3 — Vue 360° de l'alternant** : enrichir `/alternants/[id]` en fiche complète —
  KPIs, score de risque, timeline unifiée (notes, retours missions, rapports, visites,
  présences, bulletins, évaluations de compétences), accès rapides. L'écran « préparation
  d'entretien » plébiscité chez Studea.
- [x] **F4 — Signature tripartite + export PDF** : signatures horodatées (tuteur + alternant)
  sur bulletins et rapports d'étape (table `DocumentSignature`), affichage des signatures,
  vue imprimable (CSS print) du bulletin et du « livret » de l'alternant → export PDF via
  impression navigateur. Exigence OPCO/financeurs, standard Studea/Ypareo.
  - Fiche de bulletin dédiée `/bulletins/carte/[id]` (accessible aux deux parties) :
    `/bulletins/[id]` est la page de PÉRIODE, réservée au tuteur et listant N alternants —
    elle ne pouvait porter ni la signature de l'étudiant ni un PDF « un bulletin ».
  - Livret imprimable `/alternants/[id]/livret` alimenté par un endpoint d'agrégation dédié
    (`/api/users/[id]/livret`) : aucune route de liste n'exposait au tuteur les bulletins et
    rapports d'UN étudiant, et les signatures sont jointes en lot (2 requêtes).
  - `pages/alternants/[id].vue` déplacée en `pages/alternants/[id]/index.vue` pour que le
    livret soit une route sœur et non une route enfant (Nuxt exigerait sinon un `<NuxtPage />`).
- [x] **F5 — Durcissement des routes héritées** : `profiles/*`, `alternants/*`, `courses/*`,
  `course-assignments/*` passent sous `requireRole` + contrôles d'ownership/réseau
  (pré-requis de crédibilité avant toute mise en avant « conformité »).
  - Les 17 routes ne passaient que par l'`auth-guard` global : `POST /api/profiles` créait un
    compte avec un rôle arbitraire (donc `Tutor`), `GET /api/profiles` et `GET /api/alternants`
    listaient toute la base, `courses/*` et `course-assignments/*` étaient un CRUD ouvert avec
    `createdById` accepté depuis le body.
  - Recensement préalable des consommateurs : **aucune page/composant/composable n'appelle ces
    routes**. La liste des alternants passe par `GET /api/tutors/[id]/learners` et l'ajout par
    e-mail par `POST /api/tutors/[id]/learners` (inchangés) ; `pages/courses` et `pages/calendar`
    ne consomment que `/api/course-notes` et `/api/users/[id]/calendar`. Aucun usage à préserver,
    donc aucune régression fonctionnelle possible ; les routes sont conservées (domaine vivant :
    `CourseAssignment` porte les sessions du calendrier, les notes de cours et les bulletins).
  - Règles appliquées : `profiles` GET/POST/DELETE → `Tutor` (liste bornée au réseau + soi-même,
    création limitée à `Alternant|Stagiaire` avec rattachement automatique au réseau du créateur
    dans une transaction, suppression réservée à un learner du réseau) ; `profiles` GET/PUT par id
    → soi-même ou tuteur du profil, sans changement de rôle possible ; `alternants/*` → `Tutor`
    filtré sur son réseau ; `courses`/`course-assignments` → écriture `Tutor` + ownership du cours
    (`createdById` forcé depuis la session), lecture tuteur = ses cours / learner = ses affectations.
  - Schémas Zod déplacés dans `shared/utils/profiles.ts` et `shared/utils/courses.ts` (littéraux de
    chaîne, aucun enum Prisma côté partagé), helpers de visibilité dans `server/utils/profiles.ts`
    et `server/utils/courses.ts` — 404 systématique, jamais 403, pour ne pas divulguer l'existence.

### Vérifications (relecture transverse F1→F5)

- `npx prisma generate` ✅ — Prisma Client v7.8.0.
- `npx vue-tsc --noEmit` ✅ — aucune erreur.
- `npm test` ✅ — 15 fichiers, 207 tests (dont 7 nouveaux modules purs : `risk`,
  `notifications`, `overview`, `livret`, `signatures`, `profiles`, `courses`).
- `npm run build` ✅ — build Nitro complet.
- `npm run lint` ✅ — après correction d'une erreur `vue/no-deprecated-filter`
  **préexistante** dans `pages/competences/index.vue` : l'union TS
  `CompetencyLevel | undefined` écrite dans le template était lue par ESLint comme
  un filtre Vue 2. Cast extrait dans une fonction `cellLevel()` du `<script setup>`.

Contrôles de conformité passés en revue sur le diff complet `origin/main...HEAD` :

- **Leçon 6** (enums Prisma) : les 7 nouveaux modules `shared/**` n'importent que `zod`
  au runtime ; `SignatureDocumentType` et `CompetencyLevel` y sont en `import type`.
  Aucun nouveau composant n'importe de valeur d'enum. *(Reste connu et préexistant,
  hors périmètre : 11 pages importent `Role`/`ProjectStatus` en valeur — build OK.)*
- **Leçon 4** (`$fetch` SSR) : les 5 nouvelles pages chargent via `useFetch` ; les
  `$fetch` nus sont tous dans des gestionnaires d'événements (clic), jamais au setup.
- **Leçon 3** : aucun `z.uuid()`, `z.guid()` partout.
- **Routes API** : les 35 routes touchées passent toutes par `requireAuth`/`requireRole`,
  puis par un helper de visibilité renvoyant 404. Seul `signDocument()` renvoie 403/409,
  volontairement : la visibilité y est déjà tranchée en amont, l'existence n'est pas divulguée.
- **Migrations** : `prisma migrate diff --from-empty --to-schema` (Prisma 7 a renommé
  `--to-schema-datamodel`) confirme que `notifications`, `document_signatures` et l'enum
  `SignatureDocumentType` sont générés à l'identique des deux fichiers de migration écrits
  à la main (colonnes, index, FK `ON DELETE CASCADE`).
- **Nav** : `NotificationBell` est monté dans la barre d'actions (visible aussi en mobile),
  ce qui alimente `useNotificationCountState()` et donc le badge du menu mobile — une seule
  requête. Le lien `/notifications` du menu mobile est bien dans la branche « connecté »,
  tous rôles confondus. `print:hidden` sur nav/footers pour l'export PDF.
- **UI** : aucun texte anglais résiduel dans le diff `pages/` + `components/`.
- **Route déplacée** : `pages/alternants/[id].vue` → `[id]/index.vue`, aucune référence
  périmée (le `server/api/alternants/[id].get.ts` restant est une route API, sans rapport).

### P1 — backlog (features suivantes)

- [ ] **Questionnaires / campagnes d'évaluation personnalisables** signés par le trinôme (cœur de Studea).
- [ ] **Émargement par QR code / code de session** (preuve d'assiduité conforme financeurs).
- [ ] **Rôle École / organisation & pilotage par promotion** (espace tripartite complet — gros chantier de schéma).
- [ ] **Casier de documents** (Lot 4 existant — stockage fichiers).
- [ ] **Notifications email** (relances hors connexion) — nécessite un SMTP en prod.

---

## 2026-08-03 — Correctifs : production inutilisable (logo, auth, rôle) + compte de test Dokploy

### Constat

Symptômes rapportés : logo remplacé par du texte dans la nav, inscription et connexion
impossibles, rôle non sélectionnable. Reproduits sur le build de production (`npm run build`
puis `node .output/server/index.mjs`), invisibles en `npm run dev`.

Cause unique pour l'essentiel : `Failed to resolve module specifier ".prisma/client/index-browser"`
levé au chargement du bundle client → **aucune hydratation** → l'app reste du HTML statique.
Détail dans `taches/lecons.md` (2026-08-03).

### Réalisé

- [x] `shared/utils/enums.ts` : les 7 enums Prisma redéclarés en objets `as const`.
- [x] `app.vue`, 13 pages, 5 composants, `middleware/role.ts`, 10 utils partagés et 2 fichiers
      de types basculés sur ce module ; plus aucune référence à `@prisma/client` hors `server/`.
- [x] Règle ESLint `no-restricted-imports` sur `app.vue`, `pages/`, `components/`, `composables/`,
      `middleware/`, `plugins/`, `shared/` pour empêcher la régression.
- [x] `auth-guard` : les endpoints internes des modules Nuxt (`/api/_`) ne sont plus bloqués
      (icônes 401 sur toutes les pages publiques, `/api/_auth/session`). Tests ajoutés.
- [x] Nav : logo servi en SSR via deux `<img>` permutées en CSS (`dark:hidden` / `hidden dark:block`)
      au lieu d'un `<ClientOnly>` dont le fallback texte restait affiché sans hydratation.
      Le lien du logo pointe vers `/dashboard` quand l'utilisateur est connecté.
- [x] Nav : liens morts corrigés — « Produit » pointait sur la route inexistante `/product_anchor`
      (→ ancre `/#product_anchor`), « Tarifs » sur `/pricing` qui n'existe pas (lien retiré,
      à remettre quand la page existera).
- [x] `nuxt.config` : `session.cookie.secure` déclaré dans `runtimeConfig` pour rester surchargeable
      par `NUXT_SESSION_COOKIE_SECURE=false` si le déploiement est exposé en HTTP simple.
- [x] Compte de test provisionné au démarrage depuis `TEMP_LOGIN` / `TEMP_PASS`
      (+ `TEMP_ROLE`, `Tutor` par défaut) : `server/plugins/temp-account.ts`, upsert à chaque
      démarrage, échec base non bloquant. Variables passées au conteneur dans `docker-compose.yml`.
- [x] Suppression des tirets cadratins « — » des textes affichés (pages, libellés d'API,
      placeholders de valeurs vides).

### Vérifications

- `npm run lint` ✅ · `npm test` ✅ (15 fichiers, 210 tests) · `npm run build` ✅
- `grep -rl "\.prisma/client/index-browser" .output/public/_nuxt/` → vide (avant : 20 chunks).
- Parcours Playwright sur le build de production, zéro `pageerror` :
  inscription avec choix du rôle « Tuteur » (`/api/auth/me` renvoie bien `role: "Tutor"`,
  nav tuteur affichée) → déconnexion → connexion avec mauvais mot de passe (alerte
  « Identifiants invalides. ») → connexion valide → `/dashboard` conservé après rechargement.
- Balayage des 14 routes principales connecté en tuteur : toutes rendues, aucune 5xx.
- `TEMP_LOGIN` / `TEMP_PASS` : compte créé au démarrage, `POST /api/auth/login` → 200,
  connexion via l'UI OK.
- Logo vérifié en thème clair et sombre (permutation CSS).

### Reste à traiter (hors périmètre de ce lot)

- [ ] `Hydration completed but contains mismatches` sur `/alternants` et `/projects` : les
      `Intl.DateTimeFormat('fr-FR')` de ces tableaux n'ont pas de `timeZone`, donc le rendu
      serveur (UTC) et le rendu navigateur peuvent différer. Correctif propre : imposer
      `timeZone: 'Europe/Paris'` aux ~28 formateurs de l'app.
- [ ] Page `/pricing` à créer, puis remettre le lien « Tarifs » dans la nav.

## 2026-08-09 — Refonte visuelle de la homepage (`pages/index.vue`)

Objectif : moderniser la landing sans toucher ni à la palette (jaune `#F1DE02`,
fonds `#F9F9F9` / `#1F1F1E`, tokens `--ui-*`) ni aux textes (copie conservée à
l'identique). Direction : éditorial/typographique plutôt que SaaS centré générique.

- [x] Hero asymétrique (texte à gauche, visuel à droite en lg) : H1 en très grande
      taille, « mieux » surligné façon marqueur jaune, « un Excel » barré à la main
      (SVG), fond grille pointillée + halo jaune, carte étudiante en collage sur
      aplat jaune décalé avec pastilles flottantes (« À jour », « ↑ +12 % »).
- [x] Bandeau défilant (marquee CSS) avec les mots-clés du produit, entre hero et
      section problème.
- [x] En-têtes de section éditoriaux : eyebrow avec barre jaune + H2 à gauche,
      paragraphe calé à droite (grille 12 colonnes), au lieu des badges pill centrés.
- [x] « Sans / Avec alternup » en panneaux contrastés : Sans sur fond muted en
      bordure pointillée avec ✗ rouges, Avec sur panneau sombre `#1F1F1E` avec ✓
      jaunes et halo.
- [x] Bénéfices en bento asymétrique 7/5–5/7 avec index numérotés (01–04) sur
      carreau jaune ; maquettes internes conservées (recherche, notification avec
      pile suggérée, graphe, compétences) et hover lift.
- [x] CTA final en panneau sombre arrondi avec « contrôle » surligné jaune.
- [x] Apparition au scroll (IntersectionObserver + `[data-reveal]`),
      `prefers-reduced-motion` respecté partout (reveal, marquee, float, hover).
- [x] Mode sombre : panneaux sombres basculés sur les tokens (`--ui-bg-muted` +
      bordure) pour rester lisibles.

### Vérifications

- `npm run lint` ✅ · `npm test` ✅ (15 fichiers, 210 tests).
- Rendu vérifié par screenshots Playwright sur le dev server : desktop 1440px
  clair + sombre, mobile 390px. Aucune erreur console liée à la page
  (le « Hydration completed but contains mismatches » en sombre vient du
  color-mode `system`, préexistant).
- Ancre `/#product_anchor` (lien « Produit » de la nav) conservée sur le H2 de la
  section problème.

## 2026-08-09 — Calendrier : FullCalendar → Schedule-X (thème shadcn)

Objectif : remplacer le moteur d'affichage de `pages/calendar.vue` par
**Schedule-X v4** avec le thème `shadcn`, pour un rendu type « ReUI Event
Calendar » (nav sobre Aujourd'hui / ‹ › / titre / sélecteur de vue, chips
d'événements colorées). Toute la logique métier existante est conservée :
chargement via `GET /api/users/{id}/calendar`, modale de note de session,
modale de détail/suppression, modale de création (tuteur).

### Décisions

- **Vues** : `viewMonthGrid`, `viewWeek`, `viewDay`, `viewList` — vue par défaut
  `week`, comme l'ancien `timeGridWeek`. `locale: 'fr-FR'` (Schedule-X embarque
  les traductions françaises), `firstDayOfWeek: 1` (lundi).
- **Dates `Temporal`** : la v4 n'accepte plus de chaînes mais des
  `Temporal.ZonedDateTime` lus sur le **global**. Le polyfill
  (`temporal-polyfill`, peerDependency de `@schedule-x/calendar`) est chargé
  dynamiquement dans `onMounted`, et **seulement s'il manque**, pour que la
  librairie et la page partagent la même implémentation (Schedule-X valide ses
  dates avec `instanceof`). Types globaux exposés par `types/temporal.d.ts`.
- **SSR** : `createCalendar` lit `document` → création dans `onMounted`,
  `<ClientOnly>` + spinner conservés.
- **Catégories colorées** (`calendars` Schedule-X) : `session` (vert),
  `visite` (jaune de marque, détecté sur le titre — pas de type en base),
  `autre` (neutre). Couleurs clair/sombre déclarées séparément.
- **Thème sombre** : `calendarApp.setTheme('dark' | 'light')` piloté par
  `useColorMode()`. La palette du thème shadcn est remappée sur les tokens
  `--ui-*` de l'app dans le `<style>` de la page.
- **Pas de recréation du calendrier** : `events-service` (`set`) pour les
  données, `calendar-controls` (`setDate`) pour recentrer après une création.
- **Édition réservée au tuteur** : les plugins `drag-and-drop` et `resize` ne
  sont enregistrés que pour lui ; `onBeforeEventUpdateAsync` fait le
  `PUT /api/calendar-events/[id]` et renvoie `false` en cas d'échec, ce qui fait
  revenir l'événement à sa position d'origine.

### Point d'attention (dette upstream)

`@schedule-x/drag-and-drop` et `@schedule-x/resize` s'arrêtent à la **3.7.3**
(pas de v4 publiée). `resize` reste compatible, mais `drag-and-drop` expose
encore `create*DragHandler` alors que le calendrier v4 appelle `start*Drag` :
sans correctif, tout glisser-déposer lève un `TypeError`. La page installe donc
des **alias** (`createCompatibleDragAndDropPlugin`), inertes dès qu'une v4 du
plugin sortira. À retirer à ce moment-là.

### Tâches

- [x] `pages/calendar.vue` : Schedule-X + thème shadcn, 4 vues, DnD/resize,
      ligne d'heure courante, clic sur créneau vide → création pré-remplie
- [x] `shared/utils/calendar-display.ts` : `toFullCalendarEvent` →
      `toDisplayEvent` / `toCalendarCategory` (pur, dates laissées en ISO)
- [x] `tests/shared/calendar-display.test.ts` réécrit (8 cas)
- [x] `package.json` : suppression des 6 `@fullcalendar/*`, ajout de
      `temporal-polyfill` (**lock à régénérer**)
- [x] `assets/css/main.css` : plus aucune mention FullCalendar
- [x] `npm run lint` ✅ · `npx vue-tsc --noEmit` ✅ · `npm test` ✅ (212 tests)
- [x] Vérif d'intégration en Node (DOM stubbé) : `createCalendar` accepte la
      config exacte de la page, `events-service.set`, `calendar-controls.setDate`,
      `setTheme('dark')` et les alias DnD répondent

---

## 2026-08-10 — Calendrier (événement sans alternant, présence obligatoire), taille du calendrier, refonte login/register, dropdown compte

> Branche : `claude/calendar-auth-ui-updates-srnz6g`

### 1. Événement sans alternant + présence obligatoire
- [x] Prisma : `CalendarEvent.studentId` nullable + champ `presenceRequired Boolean @default(false)`
- [x] Migration SQL `optional_student_presence_required`
- [x] Zod (`shared/utils/calendar.ts`) : `studentId` optionnel, `presenceRequired`, garde-fous (courseAssignment/présence exigent un alternant)
- [x] API POST : `assertTutorOwnsLearner` seulement si alternant fourni
- [x] API attendance : ignorer/refuser les événements sans alternant
- [x] UI modale création : sélection alternant optionnelle + switch « Présence obligatoire »
- [x] Modale détail : afficher l'alternant et le badge présence
- [x] Tests `tests/shared/calendar.test.ts` mis à jour

### 2. Taille du calendrier
- [x] Hauteur adaptée au viewport (plus de débordement de page)

### 3. Refonte login/register
- [x] Fond jaune strié (SVG généré, `public/images/auth-bg.svg`)
- [x] Split : formulaire à gauche, texte sombre « Manage your student like never » à droite
- [x] Composant partagé `AuthShell.vue` utilisé par les deux pages

### 4. Dropdown compte (nav)
- [x] Remplacer nom + bouton déconnexion par un `UDropdownMenu` (Mon compte / Déconnexion en rouge)
- [x] Page `/account` minimale (infos du compte)

### Ajouts en cours de route (même session)
- [x] Bouton Megaphone (nav) ouvrant la dialog « Nouveautés » (`components/ChangelogDialog.vue`, données dans `shared/utils/changelog.ts`)
- [x] Vues applicatives centrées (`max-w-7xl mx-auto` dans `app.vue`), pages publiques/auth pleine largeur
- [x] Nav : hover carré jaune #F1DE02, page active en fond inversé (noir/blanc)
- [x] Home : pastilles du hero repositionnées vers le centre (positions des flèches du schéma)
- [x] Home : badges « À jour » et « ↑ +12 % » de la carte draggables (même mécanique GSAP)

### Revue
- Vérifié en local (Postgres 16 + `prisma migrate deploy` + comptes de test) :
  - POST /api/calendar-events sans `studentId` → 201 ; avec `presenceRequired` sans alternant → 400.
  - UI : sélection « Aucun » par défaut, case « Présence obligatoire » visible seulement avec un alternant,
    badge rouge dans la modale de détail, calendrier ajusté au viewport.
  - Login/register : fond `public/images/auth-bg.svg`, formulaire à gauche, accroche à droite.
  - Dropdown compte (Mon compte / Déconnexion en rouge), page `/account`.
  - Dialog changelog, marges latérales, hover/actif nav, drag pastilles + badges : validés par captures Playwright.
- `npm run lint` ✅ · `npm test` (216) ✅ · `npm run build` ✅

---

## 2026-08-10 — Vue Alternants en cards + onboarding par invitation email

> Branche : `claude/calendar-auth-ui-updates-srnz6g`

- [x] Vue cards par défaut (grille responsive : avatar initiales, nom, email, rôle, risque, date, retrait)
- [x] Switcher 2 tabs avec icônes (cards ↔ tableau), cards par défaut
- [x] Bouton « Attribution » : reprend l'ancien « Ajouter » (rattacher un compte existant)
- [x] Bouton « Ajouter » : onboarding par invitation email
  - [x] Modèle Prisma `Invitation` + migration (token unique, expiration 7 j, unicité tuteur+email)
  - [x] `POST /api/invitations` (tuteur) : upsert + envoi email (nodemailer, SMTP `NUXT_SMTP_*`), fallback lien à copier
  - [x] `GET /api/invitations/[token]` public (préfixe ajouté à `public-routes.ts`)
  - [x] `/register?invite=<token>` : email/rôle imposés, prénom/nom pré-remplis, bannière tuteur
  - [x] `POST /api/auth/register` : transaction création compte + rattachement réseau + invitation consommée
- [x] Tests : `tests/shared/invitations.test.ts` (5 tests) — 221 tests OK, lint OK, build OK

### Revue

Vérifié en conditions réelles (Postgres local + build de prod) : invitation créée par
un tuteur, consultation publique du lien, inscription via token (rôle/email bien imposés
côté serveur même si le client envoie autre chose), rattachement automatique au réseau,
token à usage unique (400 à la seconde utilisation), 409 si un compte existe déjà pour
l'email invité. Captures d'écran des vues cards/tableau, de la modale d'invitation et de
/register avec bannière d'invitation.

## 2026-08-11 — Ajustement : invitation par lien seul + suivi d'acceptation

- [x] Retrait de l'envoi d'email : `server/utils/mail.ts` supprimé, `nodemailer` désinstallé,
      `runtimeConfig.smtp` et clefs `NUXT_SMTP_*` retirées
- [x] `POST /api/invitations` renvoie le lien généré (valable 7 jours), à transmettre par le tuteur
- [x] `GET /api/invitations` : liste des invitations du tuteur (suivi)
- [x] `DELETE /api/invitations/[id]` : révoquer un lien / retirer une ligne du suivi
- [x] Helper partagé `invitationStatus()` : `pending` / `accepted` / `expired`
- [x] Section « Invitations » sur /alternants : statut, date d'acceptation, copie du lien, révocation
- [x] Notification `invitation_acceptee` au tuteur à l'acceptation (icône `user-check`)
- [x] Tests : 224 tests OK (statuts d'invitation couverts), lint OK, build OK

---

## 2026-08-11 — Compte modifiable, pointage journalier, correctif invitation

> Branche : `claude/account-presences-invite-oa1wrv`

### A. Correctif — lien d'invitation toujours « invalide »

- [x] Diagnostic : collision de noms de paramètres Nitro (`[token].get.ts` et `[id].delete.ts`
      dans le même dossier → le segment est nommé `id`, `getRouterParam(event, 'token')` est
      `undefined` → 404 systématique)
- [x] Déplacer la route publique vers `/api/invitations/token/[token]`
- [x] Restreindre le préfixe public à `/api/invitations/token/`
- [x] Mettre à jour `/register` + tests

### B. `/account` — modification du profil et du mot de passe

- [x] `shared/utils/account.ts` : schémas Zod (identité, changement de mot de passe)
- [x] `PUT /api/account/profile` : prénom/nom + rafraîchissement de la session
- [x] `PUT /api/account/password` : vérification du mot de passe actuel + confirmation
- [x] Refonte de `pages/account.vue` (lecture + formulaires, thème de l'app)

### C. `/presences` — pointage journalier (arrivée / départ)

- [x] Modèle Prisma `PresenceEntry` (1 pointage par personne et par jour) + migration
- [x] `shared/utils/presence-entries.ts` : schémas + helpers horaires
- [x] `GET/POST /api/presence-entries`, `DELETE /api/presence-entries/[id]`
- [x] UI alternant : carte « pointer aujourd'hui », historique, cumul d'heures
- [x] UI tuteur : pointage pour un apprenant + journal de son réseau
- [x] Tests unitaires + vérification bout en bout (Postgres local)

### Revue

**A. Invitation.** Cause racine trouvée en reproduisant le bug sur un Postgres local :
`GET /api/invitations/<token>` répondait 404 pour *tous* les tokens. Les deux fichiers
`[token].get.ts` et `[id].delete.ts` partageaient le même segment dynamique, dont Nitro
ne retient qu'un seul nom (`id`) → `getRouterParam(event, 'token')` valait `undefined`.
La route publique vit désormais sous `token/[token]`. Vérifié bout en bout : lecture
publique du lien (200), inscription via le token (email et rôle imposés par l'invitation
même quand le client en envoie d'autres), rattachement au réseau, invitation marquée
acceptée, et les routes voisines (`GET`/`POST`/`DELETE /api/invitations`) toujours en 401
pour un visiteur anonyme. Leçon consignée dans `taches/lecons.md`.

**B. Compte.** `/account` passe en lecture + édition : prénom/nom (session réécrite dans
la foulée, sinon la barre de navigation garde l'ancien nom) et mot de passe (mot de passe
actuel exigé, confirmation, refus de réutiliser l'ancien). Email et rôle restent en
lecture seule. Vérifié : mise à jour du profil, `GET /api/auth/me` à jour, 400 sur nom
vide, 400 « Mot de passe actuel incorrect », 400 sur confirmation divergente, puis
connexion refusée avec l'ancien mot de passe et acceptée avec le nouveau.

**C. Présences.** Nouveau modèle `PresenceEntry` (un pointage par personne et par jour,
horaires en minutes depuis minuit pour ne dépendre d'aucun fuseau). L'apprenant déclare
sa journée depuis une carte « Pointage du jour » (arrivée pré-remplie à l'heure courante
arrondie, départ +8 h, jamais un intervalle invalide à l'ouverture), la modifie ou
l'annule ; le tuteur pointe pour un apprenant de son réseau via une modale et voit le
journal de tout son réseau. Contrôles vérifiés : upsert sur re-pointage du même jour,
400 si le départ précède l'arrivée, 404 si on pointe pour quelqu'un hors réseau.
Captures Playwright des deux vues (apprenant / tuteur), aucune erreur console.

`npm run lint` ✅ · `npm test` (266) ✅ · `npm run build` ✅

---

## 2026-08-11 — Pointage verrouillé, types de journée, calendrier

> Branche : `claude/account-presences-invite-oa1wrv`
> Réalisé via un workflow de sous-agents (spécification Opus, écriture Sonnet, relecture Opus).

- [x] Type de journée fermé (`PresenceKind`) en remplacement du commentaire libre :
      Entreprise sur site / télétravail / congés, École en formation — sélecteur segmenté
- [x] Les congés ne comptent pas dans les cumuls d'heures (`workedMinutes`)
- [x] Verrouillage : l'apprenant crée son pointage, ne peut plus le modifier ni le supprimer
      (contrôle serveur : 403 sur re-POST et sur DELETE) ; le tuteur garde tous les droits
- [x] Journal `PresenceEntryRevision` : chaque écriture tracée (qui, quand, heures, type),
      consultable par le tuteur via une boîte de dialogue, badge « Modifié » au-delà d'une écriture
- [x] Pointages affichés dans le calendrier (catégorie `presence`, lecture seule)
- [x] Calendrier compacté : en-tête de jour, hauteur de grille (40 px/heure), cases du mois

### Revue

Relecture Opus après implémentation : conformité A/B/C confirmée par appels réels (un apprenant ne peut
ni repointer, ni supprimer, ni lire l'historique ; un tuteur hors réseau reçoit 404), quatre défauts
corrigés ensuite :

1. **Fuseau horaire du calendrier** (cause racine, préexistante) : Schedule-X rendait sa grille en UTC,
   faute d'option `timezone`. Un rendez-vous saisi à 14 h à Paris s'affichait à 12 h, et un pointage
   « arrivé à 9 h » à 7 h. La grille est désormais rendue dans le fuseau du navigateur. Vérifié en
   Europe/Paris et en UTC : le pointage 09:00–17:00 et l'événement stocké à 08:00Z s'affichent tous deux
   à l'heure attendue dans les deux fuseaux.
2. **Pointage orphelin** : un tuteur pouvait pointer pour lui-même une ligne ensuite invisible et
   indestructible. Refusé à l'écriture (400), et la suppression accepte ce cas pour les lignes existantes.
3. **Course entre deux POST simultanés** : la contrainte d'unicité remontait une 500 Prisma ; le second
   arrivé reçoit maintenant le refus métier (403).
4. **Sélecteur de type** : l'indicateur de `UTabs` débordait sur deux libellés quand les onglets
   passaient à la ligne (modale du tuteur). Remplacé par `PresenceKindPicker`, un contrôle segmenté
   qui se replie proprement en 2×2.

`npm run lint` ✅ · `npm test` (283) ✅ · `npm run build` ✅

## 2026-08-23 — Dock « Suivi » en bas à droite + correctif scroll-lock

Plan (exécuté via un workflow de sous-agents Opus) :

- [x] Déplacer le menu « Suivi » (Présences, Rapports, Bulletins, Compétences, Visites,
      Annonces, Messages) et le sélecteur d'apprenant hors de la nav, dans un dock fixe
      en bas à droite (desktop), conforme aux maquettes fournies :
      - Pastille blanche arrondie « Prénom Nom » + avatar rond noir avec initiales
      - Image de cible décorative en fond, calée dans le coin bas-droit (partiellement
        rognée), derrière la pastille
      - Menu Suivi qui s'ouvre au survol de la pastille (liste verticale, libellés à
        droite alignés avec icônes à droite)
      - Bouton « switch » (icône ⇆) à gauche de la pastille (tuteur) ouvrant le
        sélecteur d'apprenant : liste nom + rôle, coche sur la sélection, recherche,
        entrée « Tous les apprenants »
- [x] Nav desktop : retirer l'entrée « Suivi » et le LearnerFocusSwitcher ; menu mobile
      inchangé
- [x] Corriger le décalage/flickering de la scrollbar quand un dropdown/dialog s'ouvre
      (scroll-lock Reka UI) — cause racine, pas de rustine
- [x] Vérifier : lint, tests, build, absence de fuite `@prisma/client` côté client

### Revue

Implémentation par workflow de sous-agents Opus (2 explorations parallèles → 2
implémentations → 1 vérification adversariale), relue ensuite dans le contexte principal.

- **`components/LearnerDock.vue`** (nouveau) : dock fixe bas-droit (desktop, `z-40` sous la
  nav), implémentation custom sans popup Reka — donc sans verrou de scroll. Pastille
  (nom du focus / « Tous les apprenants » / nom de l'utilisateur non-tuteur), menu Suivi
  au survol et au focus clavier (délai de grâce 220 ms, Escape, fermeture au clic dehors
  et au changement de route), bouton ⇆ (tuteur) ouvrant le panneau apprenants (liste
  nom + rôle + coche, recherche insensible aux accents, « Tous les apprenants »).
- ~~`public/images/target.svg`~~ : cible décorative retirée sur retour utilisateur ;
  à la place, la pastille est jaune de marque (`--color-brand-500`) au repos et bascule en
  inversé (fond sombre, texte/icône clairs, avatar inversé à son tour) dès que le dock
  s'ouvre — survol, focus clavier ou clic.
- **Ombres** : l'interface est plate partout ailleurs (bordures, aucune ombre dans le
  reste du code). Le dock cumulait `shadow-md`/`lg`/`xl` : mesurée au pixel, l'ombre du
  panneau (`0 20px 25px`) débordait des 12 px le séparant de la pastille et s'y écrasait
  en bande grise (255 → 214). Remplacées par une élévation unique `.dock-elevation`
  (`main.css`, variante `.dark`) : contact serré + diffusion large à faible décalage,
  partagée par les quatre surfaces. Jonction remontée de 214 à 228, dégradé qui va au bout.
- **Fermeture du dock** : le survol est relu sur le DOM (`root.matches(':hover')`) au lieu
  d'un booléen mémorisé. Quand un panneau se referme sous le curseur (choix d'un
  apprenant), le navigateur n'émet aucun `mouseleave` — le pointeur n'a pas bougé, c'est
  l'élément qui disparaît — et le drapeau restait bloqué à « survolé » : le menu ne se
  refermait plus jamais. Vérifié au navigateur sur les six états (repos, survol, sortie,
  sélection puis sortie, parcours du menu, Escape).
- **`app.vue`** : entrée « Suivi » et `LearnerFocusSwitcher` retirés de la nav desktop
  (menu mobile strictement inchangé), `<LearnerDock v-if="loggedIn && !isFullBleed" />`.
- **Scroll-lock (cause racine)** : la compensation `padding-right` de Reka ne couvre que le
  flux normal du `<body>` ; tout élément `position: fixed` (nav, toasts, dock) sautait de
  la largeur de la scrollbar. Ajout dans `main.css` de `.scroll-lock-pad` / `.scroll-lock-shift`
  basés sur `var(--scrollbar-width, 0px)` (posée par Reka uniquement pendant le verrou →
  no-op sinon), appliqués à la nav, au viewport des toasts (`app.config.ts`) et au dock ;
  et `:modal="false"` sur le menu du compte (un menu de navigation n'a pas à verrouiller
  la page).
- **`useLearnerFocus.ts`** : le nettoyage d'un focus caduc migre du composant vers le
  composable (le sélecteur mobile n'est monté que menu ouvert).

`npm run lint` ✅ · `npm test` (283) ✅ · `npm run build` ✅ ·
`grep ".prisma/client/index-browser" .output/public/_nuxt/` → rien ✅

Points signalés à l'utilisateur : sur `/` et `/features`, un utilisateur connecté n'a plus
d'accès desktop au Suivi (dock masqué sur les pages plein écran) ; la cible décorative
recouvre visuellement le coin bas-droit des pages applicatives (clics non bloqués).

## 2026-08-30 — Dock aligné, offres consultables par le tuteur, page 404

Plan (réalisé) :

- [x] Centrer verticalement le bouton ⇆ du dock sur la pastille du nom.
- [x] Ouvrir la consultation du tableau des offres au tuteur, sans candidature
      ni onglet « Mes candidatures ».
- [x] Page 404 soignée (et erreurs fatales), rendue aussi pour les visiteurs anonymes.

Revue :

- **`components/LearnerDock.vue`** : le groupe de survol passait `items-end` — le bouton
  ⇆ (36 px) se calait sur le bas de la pastille (46 px) au lieu d'être centré. Passage à
  `items-center` ; centres vérifiés au navigateur (757.0 / 757.0 px).
- **`components/OffresBoard.vue`** (nouveau) : la page `/alternant/offres` est extraite en
  composant partagé avec une prop `readonly`. En lecture seule : pas d'onglet
  « Mes candidatures », pas de filtre ni de colonne Statut (largeurs redistribuées à
  100 %), pas de menu Actions ; un `?statut=` copié depuis l'espace apprenant est ignoré.
  `pages/alternant/offres/index.vue` rend `<OffresBoard />`, la nouvelle page
  `pages/tuteur/offres/index.vue` rend `<OffresBoard readonly />` (ADR-0001 : le layout et
  la garde viennent du préfixe). Lien « Offres » ajouté à la nav tuteur (desktop + mobile).
- **API** : `GET /api/offres` et `GET /api/offres/:id` acceptent `Role.Tutor`
  (`monStatut` reste null pour lui) ; `POST /api/offres/:id/statut` reste réservé aux
  apprenants — vérifié par curl : GET 200, POST 403 avec une session tuteur.
- **`error.vue`** (nouveau) : page d'erreur globale — code géant en jaune de marque sur
  halo flouté, logo (permutation light/dark comme AppShell), messages 404 / erreur
  générique, « Retour à l'accueil » (landing du rôle si connecté, sinon `/`) via
  `clearError`, footer minimal.
- **`middleware/auth.global.ts`** : une route non matchée passe la garde (`to.matched`
  vide) pour que le 404 s'affiche au lieu d'une redirection `/login` sur une page qui
  n'existe pas ; la sécurité serveur des API n'est pas concernée.

`vue-tsc` ✅ · `npm run lint` ✅ · `npm test` (363) ✅ · `npm run build` ✅ ·
`grep ".prisma/client/index-browser" .output/public/_nuxt/` → rien ✅ ·
Vérifié au navigateur (Postgres local + comptes de test) : dock ouvert, `/tuteur/offres`,
`/alternant/offres` inchangée, `/page-inexistante` → 404.

## 2026-09-01 — Largeur, menu compte, offres, page compte, calendrier Nuxt UI

> Branche : `claude/app-layout-ui-refinements-1r2593`. Lot exécuté par workflow de
> sous-agents (Sonnet), cadrage et intégration finale par la session principale.

Plan :

- [x] **Largeur** : `--container-7xl: 111rem` dans `@theme` (`assets/css/main.css`) —
      toutes les pages servies par `AppShell` s'élargissent ; `/account` garde son `max-w-3xl`.
- [x] **Menu compte** (`AppShell.vue`) : « Page vitrine » → `/` sous « Mon compte » dans
      l'app ; « Tableau de bord » → landing du rôle quand on est sur `/` ou `/features`.
- [x] **Offres** (`OffresBoard.vue`) : badge « Nouveau » jaune de marque / texte noir ;
      « Voir l'offre » noir / texte blanc dans les deux thèmes.
- [x] **Page compte** : badge « Tuteur » retiré ; « Modifier » et « Changer » alignés en haut
      à droite de leur carte (le bloc texte ne pousse plus le bouton à la ligne).
- [x] **Calendrier** : remplacement de Schedule-X par une adaptation du template Nuxt UI
      « calendar » (github.com/nuxt-ui-templates/calendar) : vues jour / semaine / mois
      (semaine par défaut), lundi, français, glisser-déposer + redimensionnement + création
      par glissé réservés au tuteur, pointages en lecture seule, modales existantes
      conservées. Logique pure dans `shared/utils/calendar-{dates,layout}.ts` + tests Vitest ;
      composants sous `components/calendar/` ; `date-fns` ajouté, 8 paquets Schedule-X et
      `temporal-polyfill` retirés.
- [x] Vérification : `prisma generate` → `nuxt prepare` → `vue-tsc` → `npm test` → `lint`
      → `nuxt build` → grep `.prisma/client/index-browser` → rendu réel (Postgres local).

Demandes ajoutées en cours de lot (réalisées) :

- [x] **Landing** : « Des offres sur un marché compliqué », « Les offres d'alternance arrivent
      chaque jour », « Un lien, un avenir, zéro Excel », accroche du bloc compte reformulée.
- [x] **Offres — filtre par ville** : colonnes `ville` / `code_postal` sur `Offre` (migration
      `offres_ville_code_postal` avec backfill SQL depuis `lieu`, remplies à l'ingestion via
      `parseLieu`), endpoint `GET /api/offres/villes?q=` (villes réellement présentes, recherche
      par nom ou code postal), `UInputMenu` dans `OffresBoard.vue`, filtre `codePostal` exact.
- [x] **Offres — filtre par période** : `dateDebut` / `dateFin` sur `datePublication` (repli
      `firstSeen`), `UCalendar` en plage dans un popover, `<UApp locale="fr">` pour les libellés.

### Revue

**Livré** — tout est vérifié en navigateur (Chromium/Playwright sur le build de prod, Postgres
local) : `vue-tsc` ✅ · `npm test` (410) ✅ · `npm run lint` ✅ · `nuxt build` ✅ ·
`grep ".prisma/client/index-browser" .output/public/_nuxt/` → rien ✅.

- **Largeur** : un seul token (`--container-7xl: 111rem`) ; `max-w-7xl` d'`AppShell` le lit,
  toutes les vues applicatives s'élargissent, `/account` reste à `max-w-3xl`.
- **Menu du compte** : `isShowcasePage` (`/`, `/features`) bascule entre « Page vitrine » → `/`
  et « Tableau de bord » → `landingPageFor(role)` ; vérifié en SSR avec une session sur `/`.
- **Offres** : `UBadge` primary solid peint `text-inverted` (blanc sur jaune) → classes
  explicites `bg-[var(--ui-primary)] text-black` ; « Voir l'offre » en `neutral solid` avec
  `bg-black text-white` forcé dans les deux thèmes (le token inversé aurait donné blanc en sombre).
- **Page compte** : le bloc texte non borné + `flex-wrap` poussait « Changer » sous la
  description ; `flex-1 min-w-0` + `shrink-0`, même structure d'en-tête pour les deux cartes.
- **Calendrier** (adaptation du template Nuxt UI `calendar`, sans sidebar, all-day, scroll infini
  du mois, view transitions ni popover d'édition) : `shared/utils/calendar-dates.ts` (plages,
  clés de jour, formatteurs `fr-FR`) et `calendar-layout.ts` (empilement par clusters/colonnes,
  snap 15 min) testés ; `useCalendarView` (vue/date dans `?view=&date=`, raccourcis t/d/w/m/←/→),
  `useCalendarContext` (provide/inject), `useEventDrag` / `useEventDraft` (gestes pointeur, tuteur
  uniquement, pointages verrouillés, nettoyage `onScopeDispose` ajouté après revue) ;
  composants `components/calendar/` (Toolbar, WeekView/DayColumn/EventBlock/EventDraft/
  NowIndicator, MonthView/MonthWeek/EventChip). `CalendarWorkspace.vue` garde ses `useFetch`
  et ses trois modales ; la création par glissé/double-clic ouvre la modale pré-remplie.
  Retirés : 8 paquets `@schedule-x/*`, `temporal-polyfill`, `types/temporal.d.ts`. Ajouté :
  `date-fns`, `@internationalized/date` (épinglé à la version transitive).
- **Bug trouvé par la vérification navigateur** : le bloc ne bougeait pas après un drag
  (mutation en place du `shallowRef` de `useFetch`) → tableau réassigné ; leçon n°13 dans
  `taches/lecons.md`. Scroll initial décalé de 10 px pour ne pas couper « 07:00 ».
- **Filtres offres** : `parseLieu` (CP à 5 chiffres + ville en casse Titre, tirets/apostrophes
  gérés) ; le filtre `q` et le filtre de dates sont combinés en `AND` (deux `OR` distincts) ;
  la migration a dû retirer trois `DROP INDEX` trigramme générés à tort par Prisma (index GIN
  non représentables dans le schéma, commentaire d'avertissement laissé dans le SQL).

**Constats hors périmètre, non traités** (à remonter) : sur la landing, les badges décoratifs
« Bulletins » et « Calendrier » se chevauchent à 1440 px ; le dock apprenant recouvre le bouton
« Voir l'offre » de la dernière ligne quand le tableau des offres atteint le bas de l'écran ;
le binding de `UCalendar` en mode plage porte un `as any` commenté (typage générique amont
`@nuxt/ui` 4.7 + TS 6 sur les classes à champs privés de `@internationalized/date`).

## 2026-09-11 — Onboarding de première connexion (questionnaire « une question par écran »)

> Branche : `claude/onboarding-system-ulxrt6`. Demande : un système d'onboarding complet à la
> première connexion / inscription, sur le modèle du composant **Questionnaire de shadcn/ui**
> (une question par écran, progression, raccourcis clavier, Précédent / Passer / Continuer,
> branchement conditionnel).

### Plan

- [x] **Modèle** : `User.onboardingCompletedAt` (null tant que le questionnaire n'est ni terminé
      ni passé) + modèle `OnboardingProfile` 1:1 (`onboarding_profiles`) — migration
      `20260911164419_onboarding_profiles`. Champs à choix fermé en `String` validées par Zod
      (pas d'enum Prisma à miroiter). **Pas de backfill** : les comptes existants verront le
      questionnaire une fois, à leur prochaine connexion (passable en un clic).
- [x] **Session** : champ `user.onboarded` dans le cookie ; `server/utils/session.ts`
      (`sessionUserSelect` + `toSessionUser`) devient le point unique des `setUserSession`
      (login, register, `account/profile.put`, onboarding).
- [x] **Logique pure** (`shared/utils/questionnaire.ts` : types, `visibleItems`,
      `isItemComplete`, `questionProgress`, raccourcis ; `shared/utils/onboarding.ts` : questions
      par rôle avec branchement, schéma Zod, `answersForRole`, `onboardingSummary`,
      `onboardingRedirect`) — 45 tests dans `tests/shared/{questionnaire,onboarding}.test.ts`.
- [x] **Composants** : `Questionnaire` (progression, transitions directionnelles, focus,
      Entrée / lettres A-Z, aria-live), `QuestionnaireChoiceGroup`, `QuestionnaireChoice`
      (carte avec `UKbd`, `aria-checked`), contexte `useQuestionnaireContext`.
- [x] **Routage** : `middleware/onboarding.global.ts` (connecté et non onboardé → `/onboarding` ;
      onboardé → `/onboarding` renvoie vers le landing sauf `?again=1`), layout `onboarding`
      (logo seul) résolu dans `app.vue`.
- [x] **API** : `GET /api/onboarding` (réponses), `POST /api/onboarding` (upsert + complétion +
      session réécrite), `POST /api/onboarding/skip` (« Compléter plus tard »).
- [x] **Pages** : `/onboarding` (questionnaire + écran de fin avec CTA adaptés : offres pour un
      apprenant en recherche, invitation pour un tuteur), section « Mon parcours » sur `/account`
      (relecture + bouton pour refaire), bloc « Parcours » sur la fiche apprenant côté tuteur
      (`overview.parcours`).
- [x] **Vérification** : `prisma generate` → `nuxt prepare` → `vue-tsc` → `vitest` → `nuxt build`
      + grep `index-browser` ; API exercée en curl ; parcours complet en navigateur (Playwright :
      inscription → redirection → clavier → fin → compte → refaire → passer, mobile 400 px et
      thème sombre, aucune erreur console).

### Questions posées

- **Apprenant** : situation (en poste / en recherche, obligatoire) → formation (établissement
  obligatoire, diplôme) → niveau → *si en poste* : entreprise (nom obligatoire, poste), dates
  de contrat/stage, rythme (*alternant seulement*) → attentes (choix multiple).
- **Tuteur** : rôle (maître d'apprentissage / tuteur pédagogique / RH / autre, obligatoire) →
  organisation (nom obligatoire, fonction) → nombre d'apprenants suivis → attentes.

### Revue

**Livré** : tout le plan. Le serveur re-nettoie les réponses selon le rôle et le branchement
(`answersForRole`) : un tuteur ne peut pas écrire de champ apprenant, un apprenant en recherche
n'a jamais d'entreprise enregistrée, un stagiaire pas de rythme.

**Décisions** : colonnes `String` + Zod plutôt que 5 enums Prisma (ajouter une option = zéro
migration) ; `onboarded` en booléen dans la session (le middleware ne fait aucun appel réseau) ;
« Passer » n'efface pas une réponse déjà donnée ; « Compléter plus tard » marque l'onboarding
terminé sans réponse, le questionnaire reste accessible depuis « Mon compte ».

**Constats hors périmètre, non traités** : avertissement d'hydratation pré-existant sur l'icône
du bouton de thème d'`AppShell` (lune/soleil) quand le système est en mode sombre — visible sur
toutes les pages de l'app, sans lien avec ce lot.

## 2026-09-22 — Onboarding v2 : questions apprenant revues, actions de démarrage du tuteur

> Branche : `claude/onboarding-system-ulxrt6`. Retours utilisateur sur la liste des questions,
> onboarding tuteur orienté action, question de l'import de calendriers externes.

### Plan

- [x] **Questions apprenant** : « Autre rythme » ouvre un écran « Précisez votre rythme »
      (semaines entreprise / école, entiers 1-52, colonnes `rythme_semaines_*`) ; attentes
      réduites à 4 (missions + compétences fusionnées, « Échanger avec mon tuteur et nouer une
      relation de confiance »).
- [x] **Bug corrigé au passage** : les libellés d'attentes étaient fusionnés entre rôles, un
      apprenant ayant coché « missions » voyait le libellé tuteur. Libellés séparés par rôle.
- [x] **Questionnaire générique** : champs `email` / `time` / `number` (bornes), étape
      `optional` (passable, vidée quand on la passe), contrôle d'étape `validate`, messages
      d'erreur précis (`itemError`).
- [x] **Onboarding tuteur** : après les questions de profil, écran « Deux actions pour bien
      démarrer » → premier apprenant (invitation, ou rattachement direct si le compte existe ;
      refus si l'email est celui d'un tuteur) → alternant ou stagiaire → jour du point de suivi
      → créneau (10:00-10:30 proposé). Écran de fin : lien d'invitation à copier + récap des
      rendez-vous + « Voir mon calendrier ».
- [x] **Point de suivi** : 12 occurrences hebdomadaires calculées en heure locale du navigateur
      (`weeklySlots`, stable au changement d'heure), créées en une transaction avec le profil.
      Si l'apprenant n'a pas encore de compte, les événements portent `invitation_id` et
      `register.post` les lui rattache à l'acceptation (migration
      `20260922222410_onboarding_tuteur_actions`, `DROP INDEX` trigramme parasites retirés).
- [x] **Serveur** : actions exécutées seulement pour un tuteur pas encore onboardé (refaire le
      questionnaire ne duplique rien) ; `issueInvitation` factorisé dans
      `server/utils/invitations.ts` et réutilisé par `POST /api/invitations`.
- [x] **Vérification** : 469 tests (TZ Paris et UTC), `vue-tsc`, ESLint, build + grep
      `index-browser` ; parcours navigateur complet (tuteur → lien → inscription de l'invitée →
      12 rendez-vous rattachés, mardi 10:00 heure de Paris avant et après le 25/10) ; curl sur
      les cas limites (email tuteur, compte existant, second envoi, apprenant envoyant des
      actions).

### Revue

**Limite assumée** : le point de suivi n'est pas un événement récurrent mais 12 occurrences
indépendantes (le modèle `CalendarEvent` n'a pas de récurrence). Chaque occurrence se
déplace ou se supprime individuellement ; au-delà de 12 semaines, le tuteur en recrée depuis
le calendrier. Une vraie récurrence (RRULE) est à traiter avec l'import de calendriers
ci-dessous.

**Constat hors périmètre** : le tableau de bord formate les dates côté serveur dans le fuseau
du conteneur (UTC) → écart d'hydratation « 08:00 » serveur / « 10:00 » navigateur, et en
production l'heure affichée au premier rendu est fausse de 1 à 2 h. Pré-existant, à corriger
(formatage client ou fuseau `Europe/Paris` explicite).

## Backlog — Import de calendriers externes (Outlook, Teams, Google) — reporté

Évalué le 2026-09-22, **reporté à une version ultérieure** : faisable mais trop gros pour ce lot.

- **Teams** n'a pas de calendrier propre : ses réunions vivent dans le calendrier Outlook /
  Exchange. Importer Outlook couvre Teams.
- **Étape 1 recommandée — abonnement ICS en lecture seule** : l'utilisateur colle l'URL
  secrète de son calendrier (Outlook « Publier un calendrier », Google « Adresse secrète au
  format iCal »). Serveur : modèle `ExternalCalendar` (URL chiffrée, c'est un secret) +
  cache d'événements, synchronisation planifiée (même mécanique que l'ingestion des offres),
  couche en lecture seule dans le calendrier. Points durs : parsing iCal avec récurrences et
  exceptions (`RRULE`/`EXDATE`, dépendance type `ical.js`), fuseaux horaires, et **réseau de
  production filtré** (sortie HTTPS vers `outlook.office365.com` / `calendar.google.com` à
  autoriser côté Dokploy).
- **Étape 0, plus simple et souvent plus utile — export** : un flux ICS Alternup par
  utilisateur (`/api/calendar/<token>.ics`) auquel Outlook, Teams et Google s'abonnent. Aucune
  dépendance, aucun appel sortant.
- **Étape 2 — synchro bidirectionnelle OAuth** (Microsoft Graph, Google Calendar API) :
  enregistrement d'application, consentement administrateur fréquent dans les écoles,
  stockage de jetons. Uniquement si l'étape 1 ne suffit pas.

## 2026-09-23 — Offres : niveau, durée, page détail

- [x] Colonnes **Niveau** (libellé court du niveau européen : CAP/BEP, Bac, Bac +2, +3, +5)
      et **Durée** (« 6 mois », « 1 an », « 18 mois ») dans le tableau des deux espaces.
- [x] `Offre.dureeMois` (`contract.duration`) : mapping d'ingestion + migration
      `20260923090000_offres_duree_mois` avec backfill depuis `raw` (rejoué et vérifié sur
      la fixture) ; `DROP INDEX` trigramme parasites retirés.
- [x] Page détail `/…/offres/[id]` : clic sur la ligne ou sur le titre, `UBreadcrumb`
      « Offres › titre » qui restaure les filtres du tableau (`useOffresListQuery`). Tous les
      champs LBA, vides compris (« Non précisé ») : description, compétences attendues /
      à acquérir, entreprise (raison sociale, marque, taille, NAF, SIRET, OPCO, IDCC, site),
      contrat (types, niveau, durée, début, mode de travail, postes, conditions d'accès),
      localisation (+ lien OpenStreetMap), candidature (lien, téléphone, CFA délégataire),
      publication (dates, statut source, ROME, diffuseur, référence). Suivi de candidature
      côté apprenant, consultation seule côté tuteur.
- [x] `GET /api/offres/:id` renvoie `detail` (vue typée) au lieu de `sources`, jamais `raw` ;
      liens de la source filtrés en http(s).
- [x] Dates du tableau des offres formatées en `Europe/Paris` : l'écart d'hydratation de
      « Dernière synchronisation » (serveur en UTC) disparaît.
- [x] Vérification : 477 tests, `vue-tsc`, ESLint, build + grep ; navigateur (clic ligne,
      clic titre, « Voir l'offre » n'ouvre pas le détail, fil d'Ariane avec filtres, statut
      « J'ai candidaté », id inconnu, tuteur, mobile sombre).

## 2026-09-23 — Offres (HTML, page détail sans cartes, survol) et onboarding « à terminer »

- [x] **HTML des descriptions LBA** : assaini côté serveur (`richTextHtml`, liste blanche
      p/strong/em/u/ul/ol/li/h3/h4/blockquote/br sans attribut ; script, style, iframe…
      supprimés avec leur contenu ; balises rééquilibrées comme un navigateur ; texte brut
      converti en paragraphes) et rendu en `v-html`. Champs courts : `plainText` (entités
      décodées). 12 tests dont contournements (`<scr<script>ipt>`, `onerror`, `javascript:`).
      Vérifié avec l'exemple REDSUP + une injection : aucun script ni `img` rendu.
- [x] **Page détail** : description, compétences et entreprise en texte posé avec intertitres,
      sans cartes ; les quatre fiches de droite restent.
- [x] **Survol des lignes du tableau** : fond inversé (noir en clair, blanc en sombre), textes
      inversés, bouton « Voir l'offre » inversé. Le survol du thème Nuxt UI
      (`[&>tr]:data-[selectable=true]:hover:bg-elevated/50`) l'emportait : même chaîne de
      variantes pour que la fusion de classes le remplace.
- [x] **Onboarding à trois états** (`todo` / `later` / `done`, colonne `onboarding_skipped_at`,
      migration `20260923120000_onboarding_skipped_at` qui reclasse en `later` les comptes
      marqués terminés sans aucune réponse). « Compléter plus tard » ne termine plus
      l'onboarding : entrée rouge « Onboarding » dans le menu du compte + relance épinglée
      `relance_onboarding` (calculée, jamais stockée, insensible à « Tout marquer comme lu »)
      jusqu'à l'envoi du questionnaire. Les actions du tuteur s'exécutent à la première
      complétion, même après un report.
- [x] **Correctif au passage** : la page /notifications fixait le compteur de la cloche au
      rendu serveur, après le rendu de la nav → écart d'hydratation du badge ; compteur
      désormais synchronisé au montage.

---

## 2026-12-04 — Refonte visuelle « pixel » (style du portfolio, couleurs Alternup)

> Demande : appliquer à Alternup le style du portfolio (grille fine, pixel, « Mistral ×
> Firecrawl »), avec ses polices, en gardant les couleurs Alternup. Référence : `docs/design.md`.

- [x] **Socle** : polices du portfolio copiées dans `public/fonts/` (Stack Sans Text / Headline /
      Notch, Geist Pixel Circle, Geist Mono) et préchargées ; Mona Sans et `@fontsource-variable`
      retirés. `--ui-radius: 0` (tout carré), classes de grille `.gsec` / `.gcol` + croix,
      `px-label`, `.px-mark`, `.px-chip`, `.px-row`, `.px-cells`, icônes pixel `public/icons/`.
- [x] **Thème Nuxt UI** : boutons à rayon 8/10 px et relief interne, badges et en-têtes de
      tableau en police pixel capitales, cartes sans ombre.
- [x] **Coquille** : nav en cellules de 64 px (`AppNavLink` + `NavPixelFill`, arc de pixels porté
      du portfolio dans `shared/utils/nav-cells.ts`), page courante remplie de jaune, colonne
      bordée sur toute la hauteur, pied de page en libellé pixel, menu mobile par paliers.
- [x] **Pages applicatives** : `PageHeader` et `StatCard` refaits, 60 libellés capitales passés en
      police pixel, tous les `rounded-full` retirés (sauf l'indicateur radio du questionnaire).
- [x] **Pages publiques** : landing et Fonctionnalités refondues sur la grille (sous-agents),
      authentification, onboarding, 403 et page d'erreur alignés.
- [x] **Vérification** : eslint, `vue-tsc`, 493 tests, `nuxt build` (aucun `index-browser` Prisma
      dans le bundle client) ; rendu contrôlé dans Chromium sur le build de production, clair,
      sombre et 390 px, espaces tuteur et alternant avec deux apprenants créés par l'API réelle.

### Revue

- **Écart assumé avec le portfolio** : son orange sert de couleur de texte ; le jaune est
  illisible sur fond clair, donc les mots accentués sont encadrés (`.px-mark`) et jamais jaunes.
- **Pastilles déplaçables du hero supprimées** (et leur GSAP Draggable) : incompatibles avec une
  grille à angle droit ; remplacées par un bandeau de cellules de modules.
- **Correctif au passage** : l'icône lune/soleil était choisie en JS et différait à
  l'hydratation quand le système est en sombre ; les deux sont rendues et permutées en CSS.
- **Reste ouvert** : croix de grille jaunes peu contrastées en clair (`--px-cross` à passer sur
  `--ui-text` si on les veut franches) ; émojis des maquettes de `features.vue` à remplacer par
  des icônes ; Geist Pixel Circle est la version reconstruite du portfolio, à remplacer par le
  fichier officiel le jour où il l'est là-bas.

### Révision du même jour — hybride portfolio × herdr.dev

Retour utilisateur : les éléments ronds rendus carrés (dock, avatars, boutons) sont laids, les
boutons-icônes de la nav n'ont pas besoin de traits, et le bon rendu est un hybride des
références (portfolio + herdr.dev). Les trois premières cases ci-dessus sont révisées ainsi :

- [x] `--ui-radius: 0.3125rem` (cartes 10 px, champs et badges 7,5 px) au lieu de 0.
- [x] Boutons en pilule plats (relief `.btn-relief` supprimé) ; `rounded-full` rétablis sur le
      dock, les avatars, compteurs, points, barres de progression, chips du calendrier.
- [x] Outils de droite de la nav : boutons ronds sans trait (`.nav-tools` supprimé) ;
      « Créer un compte » redevient un bouton.
- [x] Titres en deux tons (`.h-mute`) sur la landing et Fonctionnalités ; maquettes et fiche
      du hero arrondies.
- [x] Leçon consignée dans `taches/lecons.md`, `docs/design.md` et `AGENTS.md` réécrits.

---

## 2026-12-10 — Migration des composants : Nuxt UI → shadcn-vue

> Branche : `claude/onboarding-system-ulxrt6`. Demande : changer toute la pile de composants
> d'interface pour shadcn-vue. Les deux bibliothèques reposent sur Reka UI et Tailwind 4 :
> elles cohabitent le temps de la migration, Nuxt UI n'est retiré qu'à la fin.

Décisions prises en amont :

- Les composants shadcn vivent dans `components/ui/` (sources du dépôt, importés sans
  préfixe par `shadcn-nuxt`) et sont **stylés à la charte** (`docs/design.md`) : boutons en
  pilule, badges en police pixel, alertes teintées, champs plats.
- Les jetons `--ui-*` et les classes sémantiques de l'app (`text-muted`, `bg-elevated`…)
  **restent** : le vocabulaire shadcn (`background`, `muted-foreground`, `border`…) est
  branché dessus dans `main.css`. L'échelle de l'app (dimmed / muted / toned / highlighted)
  est plus fine que celle de shadcn ; la renommer aurait changé le rendu sans rien apporter.
- Formulaires : `Form` / `FormField` maison au-dessus des primitives `Field*` de shadcn,
  validés par les schémas Zod existants. Pas de VeeValidate : aucune dépendance de plus
  pour refaire ce que `safeParse` fait déjà.
- Toasts : `vue-sonner`. Icônes : `<Icon>` de `@nuxt/icon` (collection lucide locale) dans
  l'app, `@lucide/vue` dans les sources shadcn.

Plan :

- [x] Inventaire des usages Nuxt UI (482 occurrences, 51 fichiers, 23 composants)
- [x] Installation : `components.json`, `shadcn-nuxt`, 24 composants du registre, `lib/utils.ts`
- [x] Socle : jetons shadcn dans `main.css`, composants adaptés à la charte, `Form` /
      `FormField`, `SearchSelect`, `TooltipProvider` + `Toaster` dans `app.vue`
- [x] Pilote vérifié dans le navigateur : connexion (erreurs Zod, erreur serveur), barre de
      navigation (menu du compte, infobulles), nouveautés (modale), cloche (popover),
      sélecteur d'apprenant (liste avec recherche), thèmes clair et sombre
- [x] Migration par lots (un agent par lot de fichiers disjoints, guide commun)
- [x] Retrait de Nuxt UI : module, `app.config.ts`, `UApp`, jetons repris dans `main.css`
- [x] Séquence CI complète + contrôle `index-browser` + captures clair / sombre / mobile
- [x] Mise à jour de `docs/design.md`, `AGENTS.md`, `README.md`

### Revue

Fait : les 51 fichiers sont migrés (plus aucun `<U…>`, `useToast`, `defineShortcuts` ni
import `@nuxt/ui`), Nuxt UI et `@nuxt/fonts` sont désinstallés, `app.config.ts` supprimé.
`main.css` porte seul les jetons (`--ui-*` conservés, vocabulaire shadcn branché dessus).

Contrôles passés sur l'état final : `prisma generate`, `nuxt prepare`, `vue-tsc --noEmit`
(0 erreur), `eslint .` (rien), `npm test` (493 tests), `nuxt build`, et
`grep index-browser .output/public/_nuxt/` vide. Sur le **build de production** : balayage
de toutes les pages (tuteur 14, apprenant 15, publiques 6, onboarding) en clair et en
sombre, sans erreur ni avertissement console ; scénarios d'interaction tuteur et apprenant
(modales avec erreurs Zod, fermeture à la croix au premier clic, création de projet + toast,
onglets, calendrier, popover de période, liste de villes avec recherche) ; balayage à
390 px sans débordement horizontal.

Corrigé en cours de route :

- validation au `blur` retirée de `Form` : le message d'erreur apparaissait au `mousedown`,
  décalait la mise en page et faisait rater le clic sur la croix ou le bouton d'envoi ;
- `ComboboxInput` préremplie par la valeur sélectionnée (`:display-value="() => ''"`) ;
- bouton `sm` en `text-xs` (le « Voir l'offre » du tableau débordait) ;
- texte des badges / alertes `warning` en `yellow-800` en clair (le jaune n'est pas une
  couleur de texte) ;
- `/tuteur/alternants` à 390 px : barre d'actions et pied de carte passent à la ligne.

Limites, à dire franchement :

- 7 des 8 agents de lot ont été coupés par la limite d'usage avant de rendre leur compte
  rendu. Leur code était complet (typecheck vert après 5 erreurs corrigées dans
  `OffresBoard.vue`), mais leur vérification par lot n'a pas été rapportée ; elle est
  remplacée par les balayages ci-dessus, moins profonds.
- Non rejoués à la main : inscription et questionnaire d'onboarding jusqu'au bout, glisser-
  déposer du calendrier, signature de documents, envoi de messages, menu mobile après le
  pilote.
- Écarts connus avec Nuxt UI : `Select` n'a pas de prop `loading` (spinner local dans
  `competences`), boutons corbeille à 32 px au lieu de 24, le décalage anti-saut de
  défilement des toasts n'est pas repris par Sonner.
- `/alternant/offres` : avec cinq filtres, la case « Inclure les offres expirées » passe
  encore à la ligne.

## 2026-12-10 — Barre latérale pour les espaces connectés

> Demande : « une fois connecté, une barre latérale gauche pour la liste des liens plutôt
> que la barre en haut ».

- [x] Composant `sidebar` de shadcn-vue (+ `sheet`, `skeleton`) ; existants non écrasés
- [x] `SidebarProvider` : mode mobile seulement après montage (pas de divergence
      d'hydratation), libellés en français ; état replié lu par `useCookie` au rendu serveur
- [x] `useSpaceNav()` (liens par rôle, Suivi compris) et `useAccountMenu()` (partagé avec
      la barre publique) ; `AppSidebar` + `AppSidebarShell` ; layouts tuteur, alternant et
      default (connecté) branchés dessus
- [x] Dock apprenant supprimé : ses sept liens et le sélecteur d'apprenant sont dans la
      barre (`LearnerDock.vue`, `.dock-elevation`, `.scroll-lock-shift` retirés)
- [x] Jetons `--sidebar-*` dans `main.css`, boutons de menu en pilule, page courante en jaune
- [x] Docs : `docs/design.md`, `AGENTS.md`

### Revue

Vérifié sur le build de production, sans erreur console : tuteur en clair et en sombre
(1440 px), barre repliée (infobulles, état conservé après rechargement), menu du compte,
panneau de notifications ouvert à droite, apprenant (missions, `/account`), mobile
(barre compacte, tiroir, fermeture à la navigation). Typecheck, lint, tests et build verts.

## 2026-12-10 — Titre de page dans un bandeau

> Demande : enlever le trait sous le titre et poser le titre dans un bandeau qui prolonge
> le trait de l'en-tête de la barre latérale.

- [x] `AppSidebarShell` : bandeau de 64 px en haut de la colonne, trait bas aligné sur
      celui sous le logo, croix aux intersections
- [x] `PageHeader` : titre positionné dans le bandeau (par rapport à `.gcol`), sans trait ;
      sous-titre et actions dans le flux ; titre remis dans le flux à l'impression
- [x] Correctif : la place réservée à la barre latérale restait à l'impression
- [x] `PageHeader` slot `band` : fil d'Ariane de la page détail d'une offre dans le bandeau

### Revue

Mesuré sur le build de production : le H1 occupe le bandeau (haut 0, 64 px) sur les 14
pages tuteur, 6 pages apprenant (sombre), 4 pages de détail (projet, rapport, fiche,
livret) et sur mobile (sous la barre compacte), sans débordement ni erreur console.
Impression du livret vérifiée (titre dans le flux, plus de marge gauche). Détail d'une
offre : le fil d'Ariane occupe le bandeau (slot `band`), le titre complet reste le H1
dessous, trop long pour être tronqué.

## 2026-12-10 — Sélecteur d'apprenant en haut à droite

- [x] `AppSidebarShell` : sélecteur dans le bandeau, à droite (desktop) ; le titre lui
      laisse la place (`--band-end`, 15rem pour un tuteur)
- [x] `AppSidebar` : le sélecteur n'y reste que sous `md` (tiroir mobile)

### Revue

Build de production, 1440 et 900 px : un seul sélecteur visible, en haut à droite ; choisir
Léa Martin puis ouvrir Rapports garde le filtre (« Apprenant suivi : Léa Martin »). Mobile :
absent de la barre compacte, présent dans le tiroir. Aucune erreur console.

## 2026-12-12 — Barre latérale et en-tête façon Firecrawl, sélecteur en pastille

> Demande : disposition de la barre latérale et de l'en-tête « comme sur la capture »
> (tableau de bord Firecrawl) ; le sélecteur d'apprenant à la place du bouton de chat, en
> bas à droite, avec le design rond d'avant.

- [x] `AppSidebar` : logo + repli en tête, liens `rounded-lg`, page courante en teinte
      jaune légère, carte « Onboarding à terminer », compte avec e-mail en pied
- [x] En-tête : « Nouveautés », cloche et thème à droite du titre
- [x] `LearnerDock` (nouveau) : pastille ronde jaune en bas à droite (tuteur, desktop),
      panneau avec recherche ; `.dock-elevation` et `.scroll-lock-shift` rétablis
- [x] Boutons-icônes laissés sans bordure (correction du 2026-12-04), contrairement à la capture

### Revue

Build de production, sans erreur console : tuteur en clair et sombre (1440 px), pastille
ouverte, recherche « lea » puis choix de Léa Martin (libellé « Apprenant suivi : Léa
Martin »), retour à « Tous les apprenants », dialogue Nouveautés, barre repliée. Apprenant :
pas de pastille. Mobile : pas de pastille, sélecteur et outils dans le tiroir. Carte
d'onboarding vérifiée en passant Léa en « reporté » le temps de la capture (état restauré
ensuite), « Reprendre » mène à `/onboarding`.


## 2026-12-12 Espaces connectés sans pied de page

- [x] `AppSidebarShell` : pied de page (© et version) retiré ; il reste sur les pages publiques (`AppShell`)
- [x] `docs/design.md` : section « Pied de page » mise à jour

### Revue

vue-tsc, ESLint et build verts, aucun `index-browser` dans le bundle. Plus de `footer` sur
`/tuteur/alternants` et `/tuteur/calendar` (desktop et mobile), pas de débordement
horizontal ; la page d'accueil publique garde le sien.

## 2026-12-12 Boutons rectangulaires à petit rayon

- [x] `Button` : `rounded-full` → `rounded-md` (7,5 px), marges latérales resserrées
- [x] `Tabs` et bouton de fermeture des dialogues accordés
- [x] En-tête : « Nouveautés », cloche et thème en aplat gris (`secondary`), comme la capture Firecrawl
- [x] `docs/design.md` et `AGENTS.md` : la pilule n'est plus la règle des boutons

### Revue

vue-tsc, ESLint et build verts, aucun `index-browser`. Rayon calculé de 7,5 px sur les
boutons de `/tuteur/alternants`, en clair et en sombre, sans erreur console. Restent ronds :
avatars, pastilles, compteurs et le sélecteur d'apprenant en bas à droite.

## 2026-12-14 Badges en vraies pastilles

- [x] `Badge` : aplat plein à texte blanc (gris, vert, orange, rouge, bleu ; jaune à texte noir), `rounded-full`, Stack Sans Text, plus de capitales ni de police pixel
- [x] `docs/design.md` et `taches/lecons.md` à jour

### Revue

vue-tsc et build verts, aucun `index-browser`. Police calculée « Stack Sans Text », texte
blanc, sur `/tuteur/alternants`, `/tuteur/rapports`, `/tuteur/offres`, en clair et en
sombre, sans erreur console.

## 2026-12-23 Refonte du site public

> Demande : « Implémenter le site », d'après les maquettes validées (style de page de
> mistral.ai, polices et couleurs Alternup). Périmètre : accueil, fonctionnalités, connexion,
> inscription, navigation et pied de page publics. Les espaces connectés sont hors lot.

- [x] `shared/utils/pixels.ts` (pictogrammes, mosaïques, vague) et `shared/utils/cables.ts`
      (scènes et physique des câbles), purs et testés
- [x] Composants `Pixel*` et `Site*` ; `AppShell` réécrit (nav de 56 px, menu mobile, pied de page)
- [x] Accueil, avec l'interrupteur « Sans / Avec Alternup » et ses éléments à attraper
- [x] Fonctionnalités : filtre par profil porté par l'URL, sommaire qui suit la lecture
- [x] Connexion et inscription (`AuthShell`)
- [x] Contrôle réel : clair, sombre, 390 / 768 / 1024 / 1440 / 1920 px, câbles, connexion, console
- [x] `docs/design.md`, `AGENTS.md`, `taches/lecons.md`, séquence CI

### Revue

Écarts avec les maquettes, faute de page à montrer sans compte : « Voir l'appli » devient
« Voir les fonctionnalités », et les boutons des quatre extraits mènent à la fonctionnalité
correspondante (`/features#alertes`…). « Tuteurs » et « Apprenants » ouvrent la page
Fonctionnalités filtrée. La page 404 suit le même style.

eslint, vue-tsc, 527 tests et build verts, aucun `index-browser` dans le bundle. Sur le build
de production : accueil, fonctionnalités, connexion et inscription à 390, 768, 1024, 1440 et
1920 px (sombre à 390 et 1440), sans débordement ni erreur console. Câbles attrapés à la
souris à 390, 768 et 1440 px : retour en place à moins de 0,1 px, arrêt au bord de l'écran.
Interrupteur au clavier, animations réduites, menu mobile, filtre, sommaire, connexion juste
et fausse, inscription : vérifiés.

Reste à faire : essai des câbles sur un vrai téléphone (le doigt posé sur un élément
l'attrape au lieu de faire défiler) ; refonte des espaces connectés, qui gardent les croix
jaunes d'ici là.

## 2026-12-23 Refonte des espaces connectés

> Demande : « Enchaîne sur les espaces connectés », d'après les maquettes validées. Même
> langage que le site public : cellules bord à bord, titres de 44 px, action principale en
> noir, plus de croix jaunes. Aucun chiffre inventé : seulement ce que l'API sait calculer.

- [x] Coquille : barre latérale, bandeau de 56 px (fil d'Ariane, outils en cellules), mobile
- [x] Briques : `PageHeader`, `AppSection`, `StatCard`, `DateTile`, `UserAvatar`, `EmptyState`,
      `PageLoader`, courbe et barres
- [x] Pages maquettées : deux tableaux de bord, alternants et fiche, offres et détail
- [x] API : compléments calculés sur les vraies données (vérifiés par appels réels)
- [x] Toutes les autres pages des deux espaces, pages communes et onboarding
- [x] CSS de la grille à croix retiré, impression du livret et des bulletins intacte
- [x] Contrôle réel : deux rôles, clair, sombre, 390 / 768 / 1440 / 1920 px, console
- [x] `docs/design.md`, `AGENTS.md`, changelog, séquence CI

### Revue

- 22 pages par rôle ouvertes sur le build de production en 390, 1440 et 1920 px (tuteur) ou
  1024 px (alternant), clair et sombre à 1440 px : aucun débordement, aucune erreur de
  console, aucun écart d'hydratation. 768 px contrôlé sur sept pages tuteur.
- Actions rejouées dans le navigateur : note de cours, message, retour de mission, statut et
  filtres d'offre, ajout de compétence, ouverture des six formulaires du tuteur, livret en PDF.
- Bugs antérieurs corrigés au passage : note de cours impossible à enregistrer ; pastille
  d'apprenant fausse après `?student=` ; vue mois qui coupait les événements au lieu
  d'afficher « +N » ; `Badge` en `<div>` dans un `<p>`.
- Changements de comportement : filtres d'offres à choix unique avec compteurs, « Rejetée »
  devient « Sans suite », sessions de cours repliées, longues listes tronquées avec
  « Afficher la suite ».

## 2026-12-23 Animations de l'accueil

> Demande : animations d'apparition avec GSAP, et les six pictogrammes des escaliers du hero
> qui « tombent du ciel de façon irrégulière ».

- [x] Hero : texte en cascade, « mieux » dévoilé, traits qui se dessinent, escaliers qui montent
- [x] Pictogrammes : hauteur, ordre, inclinaison et rebonds tirés au sort à chaque visite
- [x] Sections suivantes : apparition au défilement (`ScrollTrigger.batch`)
- [x] Pas de flash au rendu serveur, animations réduites, sans JavaScript, script bloqué

### Revue

`composables/useHomeMotion.ts`, attributs `data-*` dans le gabarit, classe `motion-wait`.
Vérifié sur le build de production : 1887 px clair, 390 px sombre, navigation interne depuis
une page défilée, départ de la page pendant l'intro. Aucun élément ne reste masqué et aucun
style résiduel.

## 2026-12-28 Icônes, fonds et pictogrammes à attraper

> Demande : Pixel Icon Library pour les icônes, en noir ou blanc ; fonds en dégradé pixelisé
> plutôt qu'en cases tirées au hasard ; pictogrammes qui tombent et s'attrapent sur l'accueil
> et la connexion ; vague du pied de page noire, colorée au survol.

- [x] `@iconify-json/pixel` à la place de Lucide, composants `ui/` compris ; mention de licence
- [x] `PixelMosaic` : dégradé ondulé, cases plus petites, léger relief
- [x] `lib/falling-icons.ts` : chute, collisions, attrape et lancer, redimensionnement
- [x] `PixelWave` : noire, halo jaune qui s'estompe
- [x] Contrôle réel : clair, sombre, 390 à 1887 px, animations réduites, deux rôles

### Revue

La chute GSAP écrite d'avance est remplacée par une simulation (matter-js, chargé à la demande).
La boucle s'arrête quand tout est immobile. En sombre et en clair, aucune icône sans dessin sur
18 pages connectées.
