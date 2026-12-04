<template>
  <div class="landing overflow-x-clip">
    <!-- ============== HERO ============== -->
    <!-- Première section sous la nav : pas de trait haut ni de croix, la nav
         porte déjà les siennes. Fond quadrillé avec quelques cases teintées. -->
    <header class="gsec border-t-0">
      <div class="gcol gcol--plain px-cells relative overflow-hidden">
        <div class="hidden md:block absolute inset-0 pointer-events-none" aria-hidden="true">
          <span
            v-for="(cell, i) in tintedCells"
            :key="i"
            class="hero-cell"
            :style="{ left: cell.x * 106 + 'px', top: cell.y * 106 + 'px', '--d': i * 0.06 + 's' }"
          />
        </div>

        <div
          class="relative grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-8 items-center px-[var(--px-pad)] pt-[clamp(56px,9vw,128px)] pb-[clamp(56px,7vw,104px)]"
        >
          <!-- Colonne texte -->
          <div class="lg:col-span-7">
            <div data-reveal class="px-chip mb-8 max-w-full !whitespace-normal">
              <span class="px-dot" aria-hidden="true" />
              Fait par un alternant, pour les alternants et leurs tuteurs
            </div>

            <h1 data-reveal style="--d:.05s" class="hero-title mb-8">
              Le suivi d'alternance mérite
              <span class="px-mark">mieux</span>
              qu'<span class="strike">un&nbsp;Excel</span>
            </h1>

            <p
              data-reveal
              style="--d:.1s"
              class="text-lg leading-[1.6] text-[var(--ui-text-muted)] max-w-[560px] mb-8"
            >
              Alternup réunit le tuteur et son apprenant au même endroit. D'un côté le
              suivi : visites, rapports, bulletins, compétences, présences. De l'autre
              la progression, les missions, et une veille d'offres d'alternance
              actualisée chaque nuit.
            </p>

            <div data-reveal style="--d:.15s" class="flex flex-col sm:flex-row gap-3 mb-5">
              <UButton :to="ctaTarget" color="primary" size="xl" class="justify-center">
                Créer mon compte
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                size="xl"
                to="/features"
                class="justify-center"
              >
                Voir ce que fait Alternup
              </UButton>
            </div>

            <p data-reveal style="--d:.18s" class="px-label max-w-[560px]">
              Gratuit. Tuteur, alternant ou stagiaire : tu choisis ton rôle à
              l'inscription, sans attendre d'invitation.
            </p>
          </div>

          <!-- Colonne visuelle : carte du roster tuteur -->
          <div class="lg:col-span-5" data-reveal style="--d:.2s">
            <div class="relative max-w-[400px] mx-auto lg:ml-auto lg:mr-0 pr-3 pb-3">
              <!-- Aplat jaune décalé derrière la carte -->
              <div class="absolute inset-0 translate-x-3 translate-y-3 mr-3 mb-3 rounded-[10px] bg-brand-500" aria-hidden="true" />

              <!-- Carte apprenant, calquée sur pages/tuteur/alternants/index.vue -->
              <div class="relative rounded-[10px] bg-[var(--ui-bg-elevated)] border border-[var(--ui-text)] p-6">
                <div class="flex items-center justify-between mb-5">
                  <span class="px-label">Fiche apprenant</span>
                  <span class="px-chip px-chip--on">
                    <span class="px-dot" aria-hidden="true" />
                    À jour
                  </span>
                </div>
                <div class="flex items-center gap-4">
                  <div class="avatar-sq" style="width:56px;height:56px;font-size:15px;">
                    LM
                  </div>
                  <div class="min-w-0">
                    <strong class="block font-display text-[20px] font-medium tracking-[-0.02em] leading-tight">Léa Martin</strong>
                    <div class="text-[13px] text-[var(--ui-text-muted)] truncate">
                      lea.martin@exemple.fr
                    </div>
                  </div>
                </div>
                <div class="h-px bg-[var(--ui-border)] my-5" />
                <div class="flex flex-wrap gap-1.5">
                  <span class="px-chip">Alternant</span>
                  <span class="px-chip">
                    <span class="w-1.5 h-1.5 bg-emerald-500 shrink-0" aria-hidden="true" />
                    Suivi régulier
                  </span>
                  <span class="px-chip">
                    <UIcon name="i-lucide-calendar" class="size-3 shrink-0" />
                    Visite le 14/03
                  </span>
                </div>
                <div class="mt-5 px-label">
                  Ajoutée le 12/09
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Bandeau des modules : une cellule par module réel de l'application. -->
    <section class="gsec" aria-label="Modules">
      <ul class="gcol grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
        <li v-for="mod in modules" :key="mod.label" class="module-cell">
          <UIcon :name="mod.icon" class="size-4 shrink-0 text-[var(--ui-text-dimmed)]" aria-hidden="true" />
          <span class="px-label !text-[var(--ui-text)]">{{ mod.label }}</span>
        </li>
      </ul>
    </section>

    <section class="gsec" aria-hidden="true">
      <div class="gcol px-gap" />
    </section>

    <!-- ============== PROBLEM ============== -->
    <section class="gsec">
      <div class="gcol">
        <div class="sec-head">
          <div class="lg:col-span-7">
            <span data-reveal class="eyebrow">Le problème</span>
            <h2 id="product_anchor" data-reveal style="--d:.05s" class="sec-title">
              Le suivi tient sur trois outils, <span class="h-mute">et aucun ne se parle</span>
            </h2>
          </div>
          <p data-reveal style="--d:.1s" class="sec-lead lg:col-span-5">
            Mail, Excel, Teams : tant qu'un alternant va bien, ça passe. Le jour où ça
            coince, personne ne l'a vu venir.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 border-t border-[var(--ui-border)]">
          <!-- Sans : colonne claire -->
          <div data-reveal class="md:border-r border-[var(--ui-border)]">
            <h3 class="panel-head">
              <span class="w-2.5 h-2.5 bg-red-500 shrink-0" aria-hidden="true" />
              <span>Sans <span class="font-semibold">Alternup</span></span>
            </h3>
            <ul>
              <li v-for="(item, i) in problems" :key="i" class="line-row">
                <span class="tick tick--no" aria-hidden="true">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" stroke-width="2" stroke-linecap="square" />
                  </svg>
                </span>
                <span class="text-[var(--ui-text-muted)]">{{ item }}</span>
              </li>
            </ul>
          </div>

          <!-- Avec : colonne sombre, nette -->
          <div data-reveal style="--d:.1s" class="dark-panel border-t md:border-t-0 border-[var(--ui-border)]">
            <h3 class="panel-head text-white">
              <span class="px-dot !w-2.5 !h-2.5" aria-hidden="true" />
              <span>Avec <span class="font-semibold">Alternup</span></span>
            </h3>
            <ul>
              <li v-for="(item, i) in benefitsList" :key="i" class="line-row">
                <span class="tick tick--yes" aria-hidden="true">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5L4 7L8 3" stroke="currentColor" stroke-width="2" stroke-linecap="square" />
                  </svg>
                </span>
                <span class="text-[#A8A8A6]">
                  <strong class="text-white font-medium mr-1">{{ item.title }}</strong>
                  — {{ item.text }}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="gsec" aria-hidden="true">
      <div class="gcol px-gap" />
    </section>

    <!-- ============== DEUX ESPACES, UN MÊME DOSSIER ============== -->
    <section class="gsec">
      <div class="gcol">
        <div class="sec-head">
          <div class="lg:col-span-7">
            <span data-reveal class="eyebrow">Pour qui</span>
            <h2 data-reveal style="--d:.05s" class="sec-title">
              Deux espaces, <span class="h-mute">un même dossier</span>
            </h2>
          </div>
          <p data-reveal style="--d:.1s" class="sec-lead lg:col-span-5">
            Chacun entre par sa porte : le tuteur pilote, l'apprenant avance. Les deux
            lisent les mêmes visites, les mêmes rapports, les mêmes compétences.
            Personne ne réclame un export à l'autre.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 border-t border-[var(--ui-border)]">
          <!-- Colonne tuteur -->
          <div data-reveal class="md:border-r border-[var(--ui-border)]">
            <div class="space-head">
              <span class="px-label">Espace 01</span>
              <h3 class="space-title">Pour les tuteurs</h3>
              <p class="text-[15px] leading-[1.5] text-[var(--ui-text-muted)]">
                Tout ce qu'un tuteur ouvre dans une semaine normale, sans changer d'outil.
              </p>
            </div>
            <ul>
              <li v-for="(item, i) in tutorFeatures" :key="i" class="line-row px-row">
                <span class="px-label w-6 shrink-0 pt-0.5">{{ String(i + 1).padStart(2, '0') }}</span>
                <span class="text-[var(--ui-text-muted)]">
                  <strong class="text-[var(--ui-text)] font-medium">{{ item.title }}</strong>
                  — {{ item.text }}
                </span>
              </li>
            </ul>
          </div>

          <!-- Colonne alternants et stagiaires -->
          <div data-reveal style="--d:.1s" class="border-t md:border-t-0 border-[var(--ui-border)]">
            <div class="space-head">
              <span class="px-label">Espace 02</span>
              <h3 class="space-title">Pour les alternants et les stagiaires</h3>
              <p class="text-[15px] leading-[1.5] text-[var(--ui-text-muted)]">
                L'espace de celui qui vit l'alternance, pas seulement de celui qui la suit.
              </p>
            </div>
            <ul>
              <li v-for="(item, i) in learnerFeatures" :key="i" class="line-row px-row">
                <span class="px-label w-6 shrink-0 pt-0.5">{{ String(i + 1).padStart(2, '0') }}</span>
                <span class="text-[var(--ui-text-muted)]">
                  <strong class="text-[var(--ui-text)] font-medium">{{ item.title }}</strong>
                  — {{ item.text }}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="gsec" aria-hidden="true">
      <div class="gcol px-gap" />
    </section>

    <!-- ============== BENEFITS ============== -->
    <section class="gsec">
      <div class="gcol">
        <div class="sec-head">
          <div class="lg:col-span-7">
            <span data-reveal class="eyebrow">Bénéfices</span>
            <h2 data-reveal style="--d:.05s" class="sec-title">
              Ce que ça change, <span class="h-mute">des deux côtés</span>
            </h2>
          </div>
          <p data-reveal style="--d:.1s" class="sec-lead lg:col-span-5">
            Deux cartes pour le tuteur, deux pour l'apprenant. Le même dossier derrière.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 border-t border-[var(--ui-border)]">
          <!-- Carte 1 : Search (large) — tuteur -->
          <article data-reveal class="bento lg:col-span-7 lg:border-r">
            <div class="bento-head">
              <span class="bento-index">01</span>
              <span class="px-label">Tuteur</span>
            </div>
            <h3 class="bento-title">Tous tes alternants en un coup d'œil</h3>
            <p class="bento-text">
              Alternants et stagiaires dans la même vue, en cartes ou en tableau. Un
              badge de risque sur chaque fiche : tu vois en quelques secondes qui est
              à jour, et pour qui la visite reste à programmer.
            </p>
            <div class="bento-visual">
              <div class="w-full max-w-[440px]">
                <div class="bg-[var(--ui-bg-elevated)] border border-[var(--ui-border)] px-4 py-3 flex items-center gap-2.5 text-sm text-[var(--ui-text-muted)] mb-3">
                  <UIcon name="i-lucide-search" class="size-4 shrink-0" aria-hidden="true" />
                  Rechercher un alternant
                </div>
                <div class="flex flex-wrap gap-1.5 mb-3">
                  <span class="px-chip">I2</span>
                  <span class="px-chip">Macron Corporation</span>
                  <span class="px-chip">2025-26</span>
                </div>
                <div class="border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)]">
                  <div class="roster-row">
                    <div class="avatar-sq">LM</div>
                    <span class="name">Léa Martin</span>
                    <span class="px-chip px-chip--on">À jour</span>
                  </div>
                  <div class="roster-row">
                    <div class="avatar-sq avatar-sq--muted">KD</div>
                    <span class="name">Kevin Dubois</span>
                    <span class="px-chip">Rapport dû</span>
                  </div>
                  <div class="roster-row opacity-45">
                    <div class="avatar-sq avatar-sq--muted">SB</div>
                    <span class="name">Sofia Bensaïd</span>
                    <span class="px-chip">Visite à planifier</span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <!-- Carte 2 : Alertes de décrochage — tuteur -->
          <article data-reveal style="--d:.05s" class="bento lg:col-span-5">
            <div class="bento-head">
              <span class="bento-index">02</span>
              <span class="px-label">Tuteur</span>
            </div>
            <h3 class="bento-title">Les signaux de décrochage, avant le bilan</h3>
            <p class="bento-text">
              Assiduité en baisse, notes en recul, rapport en retard, compte silencieux
              depuis trois semaines : Alternup calcule un score par alternant et
              remonte ceux à voir en priorité, pendant qu'il est encore temps.
            </p>
            <div class="bento-visual">
              <div class="w-full max-w-[380px] border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)]">
                <div
                  v-for="reason in riskReasons"
                  :key="reason"
                  class="p-3.5 flex gap-3 items-start border-b border-[var(--ui-border)] last:border-b-0"
                >
                  <div class="w-8 h-8 bg-brand-500 shrink-0 flex items-center justify-center">
                    <UIcon name="i-lucide-triangle-alert" class="size-4 text-[#0c0c0d]" />
                  </div>
                  <p class="text-[13px] leading-[1.45] text-[var(--ui-text-toned)] m-0">
                    {{ reason }}
                  </p>
                </div>
              </div>
            </div>
          </article>

          <!-- Carte 3 : Network — apprenant -->
          <article data-reveal class="bento lg:col-span-5 lg:border-r">
            <div class="bento-head">
              <span class="bento-index">03</span>
              <span class="px-label">Apprenant</span>
            </div>
            <h3 class="bento-title">Ton tuteur est à un message</h3>
            <p class="bento-text">
              Ton tuteur au centre, ton suivi autour. Une messagerie directe, des
              annonces qui ne se perdent pas dans les mails, un calendrier partagé
              pour caler le prochain point.
            </p>
            <div class="bento-visual">
              <div class="w-full max-w-[400px] h-[260px] relative">
                <svg
                  class="absolute inset-0 w-full h-full text-[var(--ui-border-accented)]"
                  viewBox="0 0 400 260"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <g stroke="currentColor" stroke-width="1" fill="none" vector-effect="non-scaling-stroke">
                    <path d="M200,130 L80,30" />
                    <path d="M200,130 L320,30" />
                    <path d="M200,130 L20,130" />
                    <path d="M200,130 L380,130" />
                    <path d="M200,130 L90,230" />
                    <path d="M200,130 L310,230" />
                  </g>
                </svg>
                <div
                  v-for="(node, i) in netNodes"
                  :key="i"
                  class="net-node"
                  :style="{ left: node.x + '%', top: node.y + '%' }"
                >
                  <UIcon :name="node.icon" class="size-4" aria-hidden="true" />
                </div>
                <div class="net-node net-node--center" style="left:50%;top:50%;">
                  <UIcon name="i-lucide-user-round" class="size-7" aria-hidden="true" />
                </div>
              </div>
            </div>
          </article>

          <!-- Carte 4 : Mon évolution — apprenant (large) -->
          <article data-reveal style="--d:.05s" class="bento lg:col-span-7">
            <div class="bento-head">
              <span class="bento-index">04</span>
              <span class="px-label">Apprenant</span>
            </div>
            <h3 class="bento-title">Ta progression, en chiffres et pas en ressenti</h3>
            <p class="bento-text">
              Moyenne générale, taux de présence, missions terminées, compétences
              acquises, rapports validés : ton évolution se lit sur une page, à tout
              moment du semestre.
            </p>
            <div class="bento-visual">
              <div class="w-full max-w-[420px] bg-[var(--ui-bg-elevated)] border border-[var(--ui-border)] p-5">
                <div class="flex items-center gap-3 min-w-0 mb-5">
                  <span class="avatar-sq">LM</span>
                  <div class="min-w-0">
                    <div class="text-[14px] font-medium leading-tight truncate">Léa Martin</div>
                    <div class="px-label mt-0.5">Mon évolution · S2</div>
                  </div>
                </div>

                <div v-for="metric in evolutionMetrics" :key="metric.label" class="mb-3.5 last:mb-0">
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="text-[13px] text-[var(--ui-text-toned)]">
                      {{ metric.label }}
                    </span>
                    <span class="px-label">{{ metric.value }} %</span>
                  </div>
                  <div class="meter">
                    <div class="meter-fill" :style="{ width: metric.value + '%' }" />
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="gsec" aria-hidden="true">
      <div class="gcol px-gap" />
    </section>

    <!-- ============== FOCUS VEILLE D'OFFRES ============== -->
    <section class="gsec">
      <div class="gcol dark-panel">
        <div data-reveal class="grid grid-cols-1 lg:grid-cols-12">
          <div class="lg:col-span-6 px-[var(--px-pad)] py-[clamp(48px,6vw,88px)] lg:border-r border-white/10">
            <span class="eyebrow !text-[#D8D8D5]">Des offres sur un marché compliqué</span>
            <h2 class="sec-title !text-[clamp(30px,3.6vw,48px)] mb-6 text-white">
              Les offres d'alternance <span class="text-[#8a8a86]">arrivent chaque jour</span>
            </h2>
            <p class="text-[16px] leading-[1.6] text-[#A8A8A6] mb-6">
              Chaque nuit, Alternup récupère les offres d'alternance publiées sur La
              Bonne Alternance et les range dans ton espace. Le matin, tu ouvres la
              page « Offres » : c'est déjà trié, cherchable, filtrable. Tu marques
              celles où tu as postulé, et tu vois où tu en es.
            </p>
            <p class="px-label !text-[#8F8F8C]">
              Alternup n'aspire aucun profil ni aucune donnée personnelle : uniquement
              des offres publiées.
            </p>
          </div>

          <ul class="lg:col-span-6 flex flex-col justify-center border-t lg:border-t-0 border-white/10">
            <li v-for="point in offresPoints" :key="point.title" class="line-row line-row--lg">
              <span class="tick tick--yes" aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5L4 7L8 3" stroke="currentColor" stroke-width="2" stroke-linecap="square" />
                </svg>
              </span>
              <span class="text-[#A8A8A6]">
                <strong class="text-white font-medium mr-1">{{ point.title }}</strong>
                — {{ point.text }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="gsec" aria-hidden="true">
      <div class="gcol px-gap" />
    </section>

    <!-- ============== CTA ============== -->
    <!-- Aplat jaune pleine colonne (les « scènes orange » du portfolio). Le
         fond étant jaune dans les deux thèmes, le texte y reste noir. -->
    <section class="gsec">
      <div class="gcol cta">
        <div data-reveal class="px-[var(--px-pad)] py-[clamp(64px,9vw,136px)] max-w-[900px]">
          <span class="px-label !text-[#0c0c0d] mb-6 block">Alternup · compte gratuit</span>
          <h2 class="hero-title !text-[clamp(40px,6vw,88px)] mb-7">
            Un lien, <span class="whitespace-nowrap"><span class="mark-inv">un avenir</span>,</span> zéro <span class="strike strike--ink">Excel</span>
          </h2>
          <p class="text-[17px] leading-[1.6] text-[#0c0c0d]/80 max-w-[640px] mb-9">
            Compte gratuit, en moins de 5 minutes. Tuteur, tu invites tes alternants
            (et stagiaires). Alternant ou stagiaire, tu accèdes tout de suite à ton
            espace et aux offres du jour. Alternup solidifie alors le lien entre vous
            deux, et permet aux jeunes de mieux s'intégrer dans le milieu professionnel.
          </p>
          <UButton
            :to="ctaTarget"
            size="xl"
            class="cta-btn justify-center"
          >
            Créer un compte gratuit
            <span class="px-ic px-ic--arrow" aria-hidden="true" />
          </UButton>
        </div>
      </div>
    </section>

    <section class="gsec" aria-hidden="true">
      <div class="gcol h-[clamp(40px,5vw,72px)]" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { landingPageFor } from '~/shared/utils/auth-redirect'

definePageMeta({ auth: false })

const { loggedIn, user } = useUserSession()

// CTA principal : un visiteur connecté rejoint le landing de son espace, un
// visiteur anonyme est invité à créer un compte.
const ctaTarget = computed<string>(() =>
  loggedIn.value && user.value ? landingPageFor(user.value.role) : '/register'
)

// Bandeau sous le hero : une cellule par module réel de l'application.
const modules = [
  { label: 'Visites', icon: 'i-lucide-map-pin' },
  { label: 'Rapports', icon: 'i-lucide-file-text' },
  { label: 'Présences', icon: 'i-lucide-clipboard-check' },
  { label: 'Bulletins', icon: 'i-lucide-file-check' },
  { label: 'Compétences', icon: 'i-lucide-target' },
  { label: 'Offres', icon: 'i-lucide-search' },
  { label: 'Messages', icon: 'i-lucide-message-circle' },
  { label: 'Calendrier', icon: 'i-lucide-calendar' }
]

// Cases teintées du quadrillage du hero, en coordonnées de case (pas de 106 px,
// celui de `.px-cells`). Tirage fixe : même rendu serveur et client.
const tintedCells = [
  { x: 2, y: 0 },
  { x: 6, y: 1 },
  { x: 10, y: 0 },
  { x: 0, y: 3 },
  { x: 5, y: 4 },
  { x: 9, y: 5 },
  { x: 11, y: 2 },
  { x: 3, y: 6 }
]

// Satellites du schéma « ton tuteur est à un message » (positions en %).
const netNodes = [
  { x: 20, y: 11.5, icon: 'i-lucide-message-circle' },
  { x: 80, y: 11.5, icon: 'i-lucide-megaphone' },
  { x: 5, y: 50, icon: 'i-lucide-calendar' },
  { x: 95, y: 50, icon: 'i-lucide-file-text' },
  { x: 22.5, y: 88.5, icon: 'i-lucide-target' },
  { x: 77.5, y: 88.5, icon: 'i-lucide-map-pin' }
]

const problems = [
  "Un fichier de suivi qui n'est jamais à jour au bon moment",
  "Des rapports d'étape rendus en retard, ou pas rendus",
  'Des visites calées la veille, et aucune trace le lendemain',
  "Aucun signal quand un alternant commence à décrocher : tu l'apprends au bilan",
  'Des relances par mail pour obtenir une signature',
  'Des échanges éclatés entre mail, Teams et SMS',
  'Des présences notées sur une feuille qui se perd',
  'Des compétences évaluées de mémoire, en fin de semestre',
  'Et côté apprenant : chercher son alternance seul, sur dix sites, sans savoir où il a déjà postulé'
]

const benefitsList = [
  {
    title: 'Un dossier par apprenant',
    text: 'visites, rapports, bulletins, compétences, présences et missions au même endroit.'
  },
  {
    title: 'Des signaux avant le bilan',
    text: "un score de décrochage calculé sur l'assiduité des 30 derniers jours, les notes récentes comparées à la période précédente, les rapports en retard et la dernière activité."
  },
  {
    title: 'Des visites qui laissent une trace',
    text: 'planifiées dans le calendrier, compte rendu conservé, historique complet par alternant.'
  },
  {
    title: 'Rapports et bulletins signés en ligne',
    text: 'brouillon, soumission, revue du tuteur, signature électronique. Plus de pièce jointe en version 3 finale bis.'
  },
  {
    title: 'Un seul canal',
    text: 'messagerie, annonces et calendrier partagés entre le tuteur et son apprenant.'
  },
  {
    title: 'Côté apprenant',
    text: "sa progression chiffrée, et des offres d'alternance mises à jour chaque nuit."
  }
]

const tutorFeatures = [
  {
    title: 'Tableau de bord des alternants',
    text: 'alternants et stagiaires dans la même vue, en cartes ou en tableau, avec le niveau de risque affiché sur chaque fiche.'
  },
  {
    title: 'Alertes de décrochage',
    text: 'assiduité, notes récentes, rapports en retard : le score remonte qui appeler cette semaine.'
  },
  {
    title: "Livret de l'alternant",
    text: "le dossier complet d'un apprenant, sur une page, à ouvrir avant un entretien."
  },
  {
    title: 'Visites tuteur',
    text: 'planification, compte rendu, historique par alternant.'
  },
  {
    title: "Rapports d'étape",
    text: 'relecture, retours, validation et signature.'
  },
  {
    title: 'Bulletins',
    text: 'périodes de bulletin, notes, signature en ligne.'
  },
  {
    title: 'Compétences',
    text: 'tes propres domaines et grilles, évalués au fil du parcours.'
  },
  {
    title: 'Présences',
    text: 'saisie, corrections tracées, vue par période.'
  },
  {
    title: 'Projets et missions',
    text: 'tu crées, tu affectes, tu suis les avancées.'
  },
  {
    title: 'Annonces',
    text: 'un message à tes alternants, épinglé si besoin, avec le suivi des lectures.'
  },
  {
    title: 'Cours',
    text: 'les sessions de formation posées au calendrier.'
  },
  {
    title: 'Calendrier et messagerie',
    text: 'les créneaux et les échanges au même endroit que le dossier.'
  }
]

const learnerFeatures = [
  {
    title: "Veille d'offres d'alternance",
    text: 'les offres publiées, récupérées chaque nuit, avec recherche, filtres et suivi de tes candidatures.'
  },
  {
    title: 'Mon évolution',
    text: 'moyenne générale, taux de présence, missions, compétences acquises, rapports validés.'
  },
  {
    title: 'Mon tuteur',
    text: 'qui te suit, depuis quand, et comment le joindre, en une page.'
  },
  {
    title: "Mes rapports d'étape",
    text: 'rédigés en ligne, brouillon sauvegardé, soumis quand tu es prêt.'
  },
  {
    title: 'Mes bulletins',
    text: 'consultés et signés depuis ton espace.'
  },
  {
    title: 'Mes missions',
    text: 'ce que tu as à faire, où tu en es, ce que tu en retiens.'
  },
  {
    title: 'Mes compétences',
    text: 'la grille de ton tuteur, et ta progression dessus.'
  },
  {
    title: 'Mes visites',
    text: 'les points programmés avec ton tuteur, et ceux déjà passés.'
  },
  {
    title: 'Cours et notes personnelles',
    text: 'les sessions de ta formation, avec tes notes rattachées à la bonne séance.'
  },
  {
    title: 'Présences',
    text: 'ton assiduité, sans avoir à la demander.'
  },
  {
    title: 'Annonces',
    text: 'ce que ton tuteur publie, hors de ta boîte mail.'
  },
  {
    title: 'Calendrier et messagerie',
    text: 'tes créneaux, et un fil direct avec ton tuteur.'
  }
]

// Libellés repris mot pour mot de shared/utils/risk.ts (raisons du score de risque).
const riskReasons = [
  '3 absences non excusées sur les 30 derniers jours (12 % des sessions).',
  "Dernier rapport d'étape soumis il y a 41 jours.",
  'Notes en baisse : 11,5/20 sur 30 jours contre 14,2/20 sur la période précédente.'
]

const evolutionMetrics = [
  { label: 'Compétences acquises', value: 78 },
  { label: 'Assiduité', value: 91 },
  { label: 'Missions terminées', value: 60 },
  { label: 'Rapports validés', value: 83 }
]

const offresPoints = [
  {
    title: 'Actualisé chaque nuit',
    text: "l'ingestion tourne toute seule, personne n'a à cliquer."
  },
  {
    title: 'Recherche et filtres',
    text: 'par intitulé ou entreprise, par lieu, par type de contrat. Les offres expirées sont écartées par défaut.'
  },
  {
    title: 'Tes candidatures suivies',
    text: 'trois statuts par offre : vue, candidature envoyée, sans suite. Plus de tableur à côté.'
  }
]

// Apparition au scroll : ajoute .is-visible quand l'élément entre dans le viewport.
onMounted(() => {
  const targets = document.querySelectorAll('[data-reveal]')
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'))
    return
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        io.unobserve(entry.target)
      }
    }
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })
  targets.forEach(el => io.observe(el))
  onUnmounted(() => io.disconnect())
})
</script>

<style scoped>
/* Page vitrine dans le style « pixel » (docs/design.md) : sections `.gsec >
   .gcol` sans marge entre elles, tout à angle droit, aplats et traits — ni
   ombre douce ni halo. Les utilitaires communs (`px-label`, `px-chip`,
   `px-mark`, `px-row`…) viennent de assets/css/main.css. */

/* ─── Apparition au scroll : montée de 34 px, opacité par paliers ─── */
[data-reveal] {
  opacity: 0;
  transform: translateY(34px);
  transition:
    opacity 0.4s steps(5, end) var(--d, 0s),
    transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) var(--d, 0s);
}
[data-reveal].is-visible {
  opacity: 1;
  transform: none;
}
@media (prefers-reduced-motion: reduce) {
  [data-reveal] {
    opacity: 1;
    transform: none;
    transition: none;
  }
}

/* ─── Hero ─── */
.hero-title {
  font-family: var(--font-display);
  font-size: clamp(48px, 7.4vw, 108px);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
  text-wrap: balance;
}
@media (max-width: 400px) {
  .hero-title {
    font-size: 42px;
  }
}

/* Cases teintées du quadrillage (alignées sur le pas de 106 px de `.px-cells`). */
.hero-cell {
  position: absolute;
  width: 106px;
  height: 106px;
  background: var(--ui-bg-muted);
  /* Laisse voir le trait et le point de la case. */
  opacity: 0.75;
  animation: cell-in 0.3s steps(3, end) var(--d, 0s) both;
}
.dark .hero-cell {
  background: var(--ui-bg-elevated);
  opacity: 0.5;
}
@keyframes cell-in {
  from {
    opacity: 0;
  }
}

/* Mot barré : trait rouge droit, épais. */
.strike {
  white-space: nowrap;
  text-decoration: line-through;
  text-decoration-color: #ef4444;
  text-decoration-thickness: 0.09em;
}
.strike--ink {
  text-decoration-color: #0c0c0d;
}

/* ─── Bandeau des modules ─── */
.module-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 64px;
  padding: 0 18px;
  border-right: 1px solid var(--ui-border);
  border-bottom: 1px solid var(--ui-border);
  margin-bottom: -1px;
}
.module-cell:nth-child(2n) {
  border-right: 0;
}
@media (min-width: 640px) {
  .module-cell:nth-child(2n) {
    border-right: 1px solid var(--ui-border);
  }
  .module-cell:nth-child(4n) {
    border-right: 0;
  }
}
@media (min-width: 1024px) {
  .module-cell:nth-child(4n) {
    border-right: 1px solid var(--ui-border);
  }
  .module-cell:nth-child(8n) {
    border-right: 0;
  }
}

/* ─── Têtes de section ─── */
.sec-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  align-items: end;
  padding: clamp(48px, 6vw, 96px) var(--px-pad) clamp(40px, 5vw, 72px);
}
@media (min-width: 1024px) {
  .sec-head {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 2.5rem;
  }
}
.sec-title {
  font-family: var(--font-display);
  font-size: clamp(32px, 4.4vw, 60px);
  font-weight: 500;
  line-height: 1.04;
  letter-spacing: -0.04em;
  text-wrap: balance;
}
.sec-lead {
  font-size: 17px;
  line-height: 1.6;
  color: var(--ui-text-muted);
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 1.25rem;
  font-family: var(--font-pixel);
  font-size: 12px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ui-text-muted);
}
.eyebrow::before {
  content: '';
  width: 8px;
  height: 8px;
  background: var(--ui-primary);
}

/* ─── Colonnes à lignes (problème, espaces, offres) ─── */
.panel-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 28px var(--px-pad);
  border-bottom: 1px solid var(--ui-border);
  font-size: clamp(20px, 2.2vw, 28px);
  font-weight: 500;
  line-height: 1.2;
}
.space-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 32px var(--px-pad);
  border-bottom: 1px solid var(--ui-border);
}
.space-title {
  font-size: clamp(22px, 2.4vw, 32px);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.03em;
  text-wrap: balance;
}
.line-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px var(--px-pad);
  border-bottom: 1px solid var(--ui-border);
  font-size: 15px;
  line-height: 1.5;
}
.line-row:last-child {
  border-bottom: 0;
}
.line-row--lg {
  padding-block: clamp(24px, 3vw, 40px);
  font-size: 16px;
}

/* Coche / croix dans une pastille de 22 px. */
.tick {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  border-radius: 50%;
}
.tick--no {
  background: rgb(239 68 68 / 0.12);
  color: #ef4444;
}
.tick--yes {
  background: var(--ui-primary);
  color: #0c0c0d;
}

/* ─── Panneau sombre (Avec Alternup, veille d'offres) ─── */
.dark-panel {
  background: #0c0c0d;
}
.dark-panel .panel-head,
.dark-panel .line-row {
  border-color: rgb(255 255 255 / 0.1);
}
.dark .dark-panel {
  background: var(--ui-bg-muted);
}

/* ─── Cartes bento : cellules de la grille, séparées par des traits ─── */
.bento {
  display: flex;
  flex-direction: column;
  min-height: 440px;
  padding: clamp(28px, 3.4vw, 44px) var(--px-pad);
  border-color: var(--ui-border);
  border-bottom: 1px solid var(--ui-border);
  transition: background-color 0.15s;
}
.bento:nth-last-child(1) {
  border-bottom: 0;
}
@media (min-width: 1024px) {
  .bento:nth-last-child(2) {
    border-bottom: 0;
  }
}
.bento:hover {
  background: var(--ui-bg-elevated);
}
.bento-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 1.25rem;
}
.bento-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--ui-primary);
  color: #0c0c0d;
  font-family: var(--font-pixel);
  font-size: 12px;
}
.bento-title {
  margin-bottom: 0.75rem;
  font-size: clamp(20px, 2.2vw, 28px);
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.025em;
  text-wrap: balance;
}
.bento-text {
  color: var(--ui-text-muted);
  font-size: 15.5px;
  line-height: 1.55;
  max-width: 460px;
}
.bento-visual {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  margin-top: auto;
  padding-top: 2rem;
}

/* ─── Éléments de maquette ─── */
.avatar-sq {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--ui-primary);
  color: #0c0c0d;
  font-family: var(--font-pixel);
  font-size: 11px;
  letter-spacing: 0.04em;
}
.avatar-sq--muted {
  background: var(--ui-bg-accented);
  color: var(--ui-text);
}
.roster-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--ui-border);
}
.roster-row:last-child {
  border-bottom: 0;
}
.roster-row .name {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--ui-text);
}
.meter {
  height: 6px;
  background: var(--ui-bg-accented);
}
.meter-fill {
  height: 100%;
  background: var(--ui-primary);
}
.net-node {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  transform: translate(-50%, -50%);
  background: var(--ui-bg-elevated);
  border: 1px solid var(--ui-border-accented);
  color: var(--ui-text-muted);
}
.net-node--center {
  z-index: 1;
  width: 68px;
  height: 68px;
  background: #0c0c0d;
  border-color: #0c0c0d;
  color: var(--ui-primary);
  outline: 6px solid color-mix(in oklab, var(--ui-primary) 35%, transparent);
}

/* ─── CTA : aplat jaune ─── */
.cta {
  background: var(--ui-primary);
  color: #0c0c0d;
}
/* Mot encadré inversé : sur fond jaune, l'aplat devient noir. */
.mark-inv {
  display: inline-block;
  padding: 0 0.12em;
  background: #0c0c0d;
  color: var(--ui-primary);
  font-family: var(--font-notch);
}
.cta-btn {
  background: #0c0c0d;
  color: #fff;
}
.cta-btn:hover {
  background: #262626;
}
.cta-btn:focus-visible {
  outline: 2px solid #0c0c0d;
  outline-offset: 2px;
}
</style>
