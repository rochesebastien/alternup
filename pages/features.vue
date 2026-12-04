<template>
  <!-- `overflow-x-clip` et non `hidden` : `hidden` ferait de ce bloc un conteneur
       de défilement et casserait les `sticky` (barre de filtres, titres de rubrique). -->
  <div class="overflow-x-clip">
    <!-- ============== TITRE ============== -->
    <section class="gsec border-t-0">
      <div class="gcol gcol--plain relative overflow-hidden">
        <div class="hero-cells px-cells" aria-hidden="true" />
        <div class="relative flex flex-col gap-6 px-[var(--px-pad)] pt-[clamp(72px,11vw,168px)] pb-[clamp(40px,6vw,88px)]">
          <p data-reveal class="px-label">
            {{ featureCount }} fonctionnalités · {{ groups.length }} rubriques
          </p>
          <h1 data-reveal style="--d:.05s" class="font-display font-medium text-[clamp(40px,7.4vw,108px)] leading-none tracking-[-0.045em]">
            Fonctionnalités
          </h1>
          <p data-reveal style="--d:.1s" class="text-[clamp(17px,1.5vw,20px)] leading-[1.5] text-[var(--ui-text-muted)] max-w-[620px]">
            Tout ce qu'Alternup fait vraiment, côté tuteur comme côté alternant ou
            stagiaire.
          </p>
        </div>
      </div>
    </section>

    <!-- ============== FILTRES ============== -->
    <!-- Barre de cellules collée sous la nav : le filtre reste à portée pendant
         toute la lecture. -->
    <div class="gsec sticky top-16 z-30 bg-[var(--ui-bg)] border-b border-[var(--ui-border)]">
      <!-- Le défilement horizontal (mobile) est porté par un bloc interne : sur
           la colonne elle-même, `overflow` rognerait les croix. -->
      <div class="gcol">
        <div
          class="flex items-stretch h-14 overflow-x-auto"
          role="tablist"
          aria-label="Filtrer les fonctionnalités par profil"
        >
          <span class="px-label hidden sm:flex items-center px-[var(--px-pad)] border-r border-[var(--ui-border)] shrink-0">
            Profil
          </span>
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            role="tab"
            :aria-selected="activeCategory === cat.id"
            class="flt"
            :class="{ on: activeCategory === cat.id }"
            @click="activeCategory = cat.id"
          >
            {{ cat.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============== RUBRIQUES ============== -->
    <!-- Disposition « split » : titre de rubrique à gauche (collant), une ligne
         par fonctionnalité à droite. -->
    <template v-for="group in visibleGroups" :key="group.id">
      <section class="gsec border-t-0">
        <div class="gcol gcol--plain px-gap" />
      </section>

      <section class="gsec">
        <div class="gcol flex flex-col lg:flex-row">
          <header class="lg:w-[300px] xl:w-[340px] shrink-0 px-[var(--px-pad)] py-[clamp(32px,4vw,56px)]">
            <div data-reveal class="lg:sticky lg:top-[calc(7.5rem+clamp(32px,4vw,56px))] flex flex-col gap-3.5">
              <span class="px-label">{{ group.index }} · {{ audienceLabel(group.audiences) }}</span>
              <h2 class="font-display font-medium text-[clamp(28px,3.2vw,44px)] leading-[1.1] tracking-[-0.03em] text-balance">
                {{ group.title }}
              </h2>
              <span class="px-label">
                {{ group.features.length }} {{ group.features.length > 1 ? 'fonctionnalités' : 'fonctionnalité' }}
              </span>
            </div>
          </header>

          <div class="flex-1 min-w-0 border-t lg:border-t-0 lg:border-l border-[var(--ui-border)] -mb-px">
            <article
              v-for="feature in group.features"
              :key="feature.id"
              data-reveal
              class="px-row grid grid-cols-1 xl:grid-cols-2 gap-8 xl:gap-10 items-start px-[var(--px-pad)] py-[clamp(32px,4vw,56px)] border-b border-[var(--ui-border)]"
            >
              <!-- Texte -->
              <div class="min-w-0">
                <ul class="flex flex-wrap gap-1.5 mb-4" aria-label="Profils concernés">
                  <li v-for="a in feature.audiences" :key="a" class="px-chip">
                    {{ audienceNames[a] }}
                  </li>
                </ul>
                <h3 class="font-display font-medium text-[clamp(20px,2.2vw,28px)] leading-[1.2] tracking-[-0.025em] text-balance mb-2.5">
                  {{ feature.title }}
                </h3>
                <p class="text-[15.5px] leading-[1.6] text-[var(--ui-text-muted)]">
                  {{ feature.description }}
                </p>
                <ul v-if="feature.bullets" class="mt-5 space-y-2.5">
                  <li
                    v-for="(b, i) in feature.bullets"
                    :key="i"
                    class="flex items-start gap-2.5 text-[14.5px] leading-[1.5] text-[var(--ui-text-toned)]"
                  >
                    <span class="mt-[7px] w-1.5 h-1.5 bg-brand-500 shrink-0" aria-hidden="true" />
                    {{ b }}
                  </li>
                </ul>
              </div>

              <!-- Maquette -->
              <div class="mock min-w-0" aria-hidden="true">
                <component :is="feature.mockup" />
              </div>
            </article>
          </div>
        </div>
      </section>
    </template>

    <section v-if="visibleGroups.length === 0" class="gsec">
      <div class="gcol px-[var(--px-pad)] py-16 text-[var(--ui-text-muted)]">
        Aucune fonctionnalité pour ce filtre.
      </div>
    </section>

    <section class="gsec border-t-0">
      <div class="gcol gcol--plain px-gap" />
    </section>

    <!-- ============== DEUX ESPACES, DEUX PORTES ============== -->
    <section class="gsec">
      <div data-reveal class="gcol flex flex-col lg:flex-row">
        <div class="lg:w-[300px] xl:w-[340px] shrink-0 flex flex-col gap-3.5 px-[var(--px-pad)] py-[clamp(32px,4vw,56px)]">
          <span class="px-label">Accès</span>
          <h2 class="font-display font-medium text-[clamp(28px,3.2vw,44px)] leading-[1.1] tracking-[-0.03em] text-balance">
            Deux espaces, <span class="h-mute">deux portes</span>
          </h2>
        </div>
        <div class="flex-1 min-w-0 border-t lg:border-t-0 lg:border-l border-[var(--ui-border)] px-[var(--px-pad)] py-[clamp(32px,4vw,56px)]">
          <p class="text-[clamp(17px,1.5vw,20px)] leading-[1.6] text-[var(--ui-text-muted)] max-w-[680px]">
            Les tuteurs entrent par <code class="mock-code">/tuteur</code>, les
            alternants et les stagiaires par <code class="mock-code">/alternant</code>.
            Chacun voit son espace et rien d'autre : l'accès est vérifié à l'entrée de
            chaque route, pas laissé au hasard d'un menu.
          </p>
        </div>
      </div>
    </section>

    <section class="gsec border-t-0">
      <div class="gcol gcol--plain px-gap border-t border-[var(--ui-border)]" />
    </section>

    <!-- ============== CTA ============== -->
    <section class="gsec">
      <div class="gcol">
        <div
          data-reveal
          class="dark-panel px-cells relative flex flex-col items-start gap-6 px-[var(--px-pad)] py-[clamp(56px,8vw,120px)]"
        >
          <h2 class="font-display font-medium text-[clamp(34px,5.4vw,76px)] leading-[1.08] tracking-[-0.04em] text-white text-balance max-w-[900px]">
            Un compte, <span class="whitespace-nowrap"><span class="px-mark">deux espaces</span>,</span> zéro <span class="strike">Excel</span>
          </h2>
          <p class="text-[17px] leading-[1.55] text-[#A8A8A6] max-w-[600px]">
            Compte gratuit, en moins de 5 minutes. Tuteur, tu invites tes alternants
            dans la foulée. Alternant ou stagiaire, tu accèdes tout de suite à ton
            espace et aux offres du jour.
          </p>
          <UButton :to="ctaTarget" color="primary" size="xl">
            Créer un compte gratuit
          </UButton>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import { landingPageFor } from '~/shared/utils/auth-redirect'

definePageMeta({ auth: false })
useHead({ title: 'Fonctionnalités - Alternup' })

const { loggedIn, user } = useUserSession()

// CTA final : un visiteur connecté rejoint le landing de son espace, un
// visiteur anonyme est invité à créer un compte.
const ctaTarget = computed<string>(() =>
  loggedIn.value && user.value ? landingPageFor(user.value.role) : '/register'
)

type Audience = 'tutor' | 'learner'

const categories = [
  { id: 'all', label: 'Toutes' },
  { id: 'tutor', label: 'Tuteurs' },
  { id: 'learner', label: 'Alternants & stagiaires' }
] as const

type CatId = (typeof categories)[number]['id']
const activeCategory = ref<CatId>('all')

const audienceNames: Record<Audience, string> = {
  tutor: 'Tuteurs',
  learner: 'Alternants & stagiaires'
}

function audienceLabel(audiences: Audience[]): string {
  return audiences.map(a => audienceNames[a]).join(' + ')
}

// ============== MOCKUPS ==============
// Petites maquettes statiques (h()) : même vocabulaire visuel dans tout le
// fichier (mockup-frame, mock-chip, badges en police pixel), tout à angle droit. Aucune ne lit de données
// réelles ; le contenu illustre des écrans qui existent réellement dans l'app.

type RiskKind = 'ok' | 'vigilance' | 'alerte'

function riskBadgeClass(kind: RiskKind): string {
  if (kind === 'ok') return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
  if (kind === 'vigilance') return 'bg-[#FFE9A8] text-[#6b4e00]'
  return 'bg-[#FFB4B4] text-[#7a1c1c]'
}

const riskLabels: Record<RiskKind, string> = {
  ok: 'Aucun signal',
  vigilance: 'Vigilance',
  alerte: 'Alerte'
}

const MockDashboard = () => h('div', { class: 'mockup-frame' }, [
  h('div', { class: 'mockup-toolbar' }, [
    h('span', { class: 'mockup-dot' }),
    h('span', { class: 'mockup-dot' }),
    h('span', { class: 'mockup-dot bg-brand-500' }),
    h('span', { class: 'ml-3 font-mono text-[11px] text-[var(--ui-text-muted)]' }, 'alternup.app/tuteur/alternants')
  ]),
  h('div', { class: 'p-5 sm:p-7 space-y-4' }, [
    h('div', { class: 'flex items-center gap-3 mb-4' }, [
      h('div', { class: 'flex-1 bg-[var(--ui-bg-muted)] h-9 flex items-center px-4 text-[13px] text-[var(--ui-text-muted)]' }, '🔍  Rechercher un alternant'),
      h('div', { class: ' bg-brand-500 text-black h-9 px-4 flex items-center text-[13px] font-semibold' }, '+ Ajouter')
    ]),
    h('div', { class: 'flex flex-wrap gap-2 mb-2' }, [
      h('span', { class: 'mock-chip mock-chip-active' }, 'Cartes'),
      h('span', { class: 'mock-chip' }, 'Tableau')
    ]),
    h('div', { class: 'space-y-2.5' }, [
      mockRow('LM', 'Léa Martin', 'Alternant', 'ok', '#FFD93D'),
      mockRow('KD', 'Kevin Dubois', 'Alternant', 'vigilance', '#FFB4B4'),
      mockRow('SB', 'Sofia Bensaïd', 'Stagiaire', 'alerte', '#B4E1FF'),
      mockRow('TP', 'Thomas Petit', 'Stagiaire', 'ok', '#C9F2D1')
    ])
  ])
])

function mockRow(initials: string, name: string, role: string, kind: RiskKind, avatarBg: string) {
  return h('div', { class: 'flex items-center gap-3 border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] px-3.5 py-2.5' }, [
    h('div', {
      class: 'w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
      style: `background:${avatarBg};color:#1F1F1E;`
    }, initials),
    h('div', { class: 'flex-1 min-w-0 flex items-center gap-1.5' }, [
      h('span', { class: 'text-[13.5px] font-semibold truncate text-[var(--ui-text)]' }, name),
      h('span', { class: 'font-pixel text-[10.5px] uppercase tracking-[0.04em] px-1.5 py-0.5 bg-[var(--ui-bg-muted)] text-[var(--ui-text-toned)] shrink-0 hidden sm:inline' }, role)
    ]),
    h('span', { class: `font-pixel text-[11px] uppercase tracking-[0.04em] px-2.5 py-1 whitespace-nowrap ${riskBadgeClass(kind)}` }, riskLabels[kind])
  ])
}

const MockAlerts = () => h('div', { class: 'mockup-frame p-5 sm:p-7 space-y-3' }, [
  h('div', { class: 'flex items-center justify-between mb-2' }, [
    h('span', { class: 'text-sm font-bold' }, 'Mes alertes'),
    h('span', { class: 'text-xs text-[var(--ui-text-muted)]' }, '3 nouvelles')
  ]),
  mockAlert('Rapport d\'étape en retard', 'Kevin Dubois : échéance dépassée de 3 jours', 'il y a 1h', '⏰'),
  mockAlert('Visite à planifier', 'Sofia Bensaïd : aucune visite prévue ce semestre', 'il y a 4h', '📅'),
  mockAlert('Mission en retard', 'Thomas Petit : échéance de mission dépassée', 'hier', '📋')
])

function mockAlert(title: string, desc: string, time: string, emoji: string) {
  return h('div', { class: ' border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-4 flex gap-3.5' }, [
    h('div', { class: 'w-10 h-10 bg-brand-500 flex items-center justify-center text-lg shrink-0' }, emoji),
    h('div', { class: 'flex-1 min-w-0' }, [
      h('div', { class: 'flex items-baseline justify-between gap-2' }, [
        h('strong', { class: 'text-[14px] font-bold truncate' }, title),
        h('span', { class: 'text-[11px] text-[var(--ui-text-muted)] whitespace-nowrap' }, time)
      ]),
      h('p', { class: 'text-[13px] text-[var(--ui-text-muted)] mt-0.5 leading-[1.4]' }, desc)
    ])
  ])
}

const MockNotifications = () => h('div', { class: 'mockup-frame p-5 sm:p-7 space-y-3' }, [
  h('div', { class: 'flex items-center justify-between mb-2' }, [
    h('span', { class: 'text-sm font-bold' }, 'Notifications'),
    h('span', { class: 'text-xs text-[var(--ui-text-muted)]' }, '2 non lues')
  ]),
  mockAlert('Nouveau message', 'Léa Martin t\'a envoyé un message', 'il y a 20 min', '💬'),
  mockAlert('Rapport à relire', 'Le rapport d\'étape de Kevin Dubois attend ta relecture', 'il y a 2h', '📝'),
  mockAlert('Point à caler', 'Aucune visite programmée cette semaine avec Sofia Bensaïd', 'hier', '📅')
])

const MockLivret = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-5' }, [
    h('span', { class: 'text-sm font-bold' }, 'Livret : Léa Martin'),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)]' }, 'I2 · Alternant')
  ]),
  h('div', { class: 'grid grid-cols-3 gap-2.5' }, [
    statTile('Visites', '4', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]'),
    statTile('Rapports', '3', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]'),
    statTile('Bulletins', '2', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]'),
    statTile('Compétences', '12', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]'),
    statTile('Présences', '96 %', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]'),
    statTile('Missions', '5/8', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]')
  ])
])

function statTile(label: string, value: string, cls: string) {
  return h('div', { class: ` p-3 ${cls}` }, [
    h('div', { class: 'text-[10.5px] font-semibold opacity-70' }, label),
    h('div', { class: 'text-lg font-extrabold' }, value)
  ])
}

const MockAnnonce = () => h('div', { class: 'mockup-frame p-5 sm:p-7 space-y-2.5' }, [
  h('div', { class: 'flex items-center justify-between mb-2' }, [
    h('span', { class: 'text-sm font-bold' }, 'Annonces'),
    h('span', { class: 'text-xs text-[var(--ui-text-muted)]' }, '3 diffusées')
  ]),
  mockAnnonceRow('Créneaux de visite ouverts pour juin', true, '14 / 18 lu'),
  mockAnnonceRow('Nouvelle procédure de rapport d\'étape', false, '9 / 18 lu'),
  mockAnnonceRow('Pense à mettre à jour tes présences', false, '18 / 18 lu')
])

function mockAnnonceRow(title: string, pinned: boolean, readStat: string) {
  return h('div', { class: ' border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] px-3.5 py-2.5 flex items-center gap-2.5' }, [
    h('span', { class: 'text-sm shrink-0' }, pinned ? '📌' : '📣'),
    h('span', { class: 'flex-1 min-w-0 text-[13.5px] font-medium truncate' }, title),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)] whitespace-nowrap' }, readStat)
  ])
}

const MockInvitation = () => h('div', { class: 'mockup-frame p-5 sm:p-7 space-y-4' }, [
  h('div', { class: 'text-sm font-bold' }, 'Inviter un alternant'),
  h('div', { class: 'flex gap-2' }, [
    h('span', { class: 'mock-chip mock-chip-active' }, 'Alternant'),
    h('span', { class: 'mock-chip' }, 'Stagiaire')
  ]),
  h('div', { class: 'flex items-center gap-2 bg-[var(--ui-bg-muted)] pl-4 pr-1.5 py-1.5' }, [
    h('span', { class: 'flex-1 min-w-0 text-[12.5px] text-[var(--ui-text-muted)] truncate' }, 'alternup.app/invite/8f3d2a1c…'),
    h('span', { class: ' bg-brand-500 text-black text-[12px] font-semibold px-3.5 py-1.5 shrink-0' }, 'Copier')
  ]),
  h('div', { class: 'space-y-2 pt-1' }, [
    h('div', { class: 'px-label' }, 'En attente'),
    mockPendingRow('kevin.dubois@mail.fr', 'expire dans 6 jours'),
    mockPendingRow('sofia.bensaid@mail.fr', 'expire dans 2 jours')
  ])
])

function mockPendingRow(email: string, expiry: string) {
  return h('div', { class: 'flex items-center justify-between gap-2 bg-[var(--ui-bg-muted)] px-3 py-2' }, [
    h('span', { class: 'text-[12.5px] font-medium truncate' }, email),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)] whitespace-nowrap' }, expiry)
  ])
}

const MockVisit = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Visite tuteur : Léa Martin'),
    h('span', { class: 'font-pixel text-[11px] uppercase tracking-[0.04em] bg-brand-500 text-black px-2 py-0.5' }, 'Réalisée')
  ]),
  h('div', { class: 'grid grid-cols-2 gap-3 mb-4 text-[13px]' }, [
    h('div', { class: ' bg-[var(--ui-bg-muted)] p-3' }, [
      h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-0.5' }, 'Date'),
      h('div', { class: 'font-semibold' }, 'Jeu. 12 juin · 14h')
    ]),
    h('div', { class: ' bg-[var(--ui-bg-muted)] p-3' }, [
      h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-0.5' }, 'Mode'),
      h('div', { class: 'font-semibold' }, 'Visioconférence')
    ])
  ]),
  h('div', { class: 'space-y-3' }, [
    h('div', { class: ' bg-[var(--ui-bg-muted)] p-3.5' }, [
      h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-1' }, 'Compte rendu'),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] mb-1.5' }),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] w-[70%]' })
    ]),
    h('div', { class: ' bg-[var(--ui-bg-muted)] p-3.5' }, [
      h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-1' }, 'Prochaines étapes'),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] w-[55%]' })
    ])
  ])
])

const MockSkills = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-5' }, [
    h('span', { class: 'text-sm font-bold' }, 'Compétences : Léa Martin'),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)]' }, 'Mis à jour il y a 2 j')
  ]),
  h('div', { class: 'space-y-3.5' }, [
    mockSkillBar('Conception logicielle', 85),
    mockSkillBar('Communication client', 60),
    mockSkillBar('Tests automatisés', 72),
    mockSkillBar('Gestion de projet', 40)
  ])
])

function mockSkillBar(label: string, percent: number) {
  return h('div', {}, [
    h('div', { class: 'flex items-center justify-between mb-1.5' }, [
      h('span', { class: 'text-[13px] font-medium text-[var(--ui-text-toned)]' }, label),
      h('span', { class: 'text-[11.5px] font-semibold text-[var(--ui-text-muted)]' }, `${percent} %`)
    ]),
    h('div', { class: 'h-2 bg-[var(--ui-bg-muted)] overflow-hidden' }, [
      h('div', { class: 'h-full bg-brand-500', style: `width:${percent}%;` })
    ])
  ])
}

const MockEvolution = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Mon évolution'),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)]' }, 'Semestre 2')
  ]),
  h('div', { class: 'grid grid-cols-3 gap-2.5 mb-4' }, [
    statTile('Moyenne', '14,2/20', 'bg-brand-500 text-black'),
    statTile('Présence', '91 %', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]'),
    statTile('Missions', '5 / 8', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text)]')
  ]),
  h('div', { class: 'space-y-3.5' }, [
    mockSkillBar('Compétences acquises', 78),
    mockSkillBar('Rapports validés', 83)
  ])
])

const MockReport = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Rapport d\'étape S1'),
    h('span', { class: 'font-pixel text-[11px] uppercase tracking-[0.04em] bg-[#FFD93D] text-black px-2 py-0.5' }, 'Brouillon')
  ]),
  h('div', { class: 'space-y-3' }, [
    h('div', { class: ' bg-[var(--ui-bg-muted)] p-3.5' }, [
      h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-1' }, 'Missions réalisées'),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] mb-1.5' }),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] mb-1.5 w-[85%]' }),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] w-[60%]' })
    ]),
    h('div', { class: ' bg-[var(--ui-bg-muted)] p-3.5' }, [
      h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-1' }, 'Difficultés rencontrées'),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] mb-1.5 w-[70%]' }),
      h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] w-[40%]' })
    ]),
    h('div', { class: 'flex gap-2 pt-1' }, [
      h('span', { class: ' bg-brand-500 text-black text-[12px] font-semibold px-3.5 py-1.5' }, 'Soumettre'),
      h('span', { class: ' border border-[var(--ui-border)] text-[12px] font-medium px-3.5 py-1.5' }, 'Aperçu')
    ])
  ])
])

const MockBulletin = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Bulletin S1 · Léa Martin'),
    h('span', { class: 'font-pixel text-[11px] uppercase tracking-[0.04em] bg-brand-500 text-black px-2 py-0.5' }, 'Publié')
  ]),
  h('div', { class: ' bg-[var(--ui-bg-muted)] p-3.5 mb-3' }, [
    h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-1' }, 'Commentaire général'),
    h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] mb-1.5' }),
    h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] w-[65%]' })
  ]),
  h('div', { class: 'space-y-2' }, [
    mockChecklistRow('Consultable dans l\'espace alternant', true),
    mockChecklistRow('Signature électronique', true)
  ])
])

function mockChecklistRow(label: string, done: boolean) {
  return h('div', { class: 'flex items-center gap-2.5 text-[13.5px]' }, [
    h('span', {
      class: done
        ? 'w-5 h-5 bg-brand-500 text-black flex items-center justify-center shrink-0'
        : 'w-5 h-5 border-2 border-[var(--ui-border-accented)] shrink-0'
    }, done ? '✓' : ''),
    h('span', { class: done ? 'text-[var(--ui-text)]' : 'text-[var(--ui-text-muted)]' }, label)
  ])
}

const MockCalendar = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Semaine du 9 juin'),
    h('div', { class: 'flex gap-1.5' }, [
      h('span', { class: 'mock-chip' }, 'Jour'),
      h('span', { class: 'mock-chip mock-chip-active' }, 'Semaine'),
      h('span', { class: 'mock-chip' }, 'Mois'),
      h('span', { class: 'mock-chip' }, 'Liste')
    ])
  ]),
  h('div', { class: 'grid grid-cols-5 gap-2' }, [
    mockCalendarDay('Lun 9', [{ label: 'Visite Léa M.', cls: 'bg-brand-500 text-black' }]),
    mockCalendarDay('Mar 10', []),
    mockCalendarDay('Mer 11', [{ label: 'Cours DevOps', cls: 'bg-[#B4E1FF] text-[#1a4a6e]' }]),
    mockCalendarDay('Jeu 12', [{ label: 'Visite Kevin D.', cls: 'bg-brand-500 text-black' }, { label: 'Point équipe', cls: 'bg-[var(--ui-bg-accented)] text-[var(--ui-text-toned)]' }]),
    mockCalendarDay('Ven 13', [])
  ])
])

function mockCalendarDay(label: string, events: { label: string, cls: string }[]) {
  return h('div', { class: ' border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-2 min-h-[104px]' }, [
    h('div', { class: 'text-[10.5px] font-semibold text-[var(--ui-text-muted)] mb-1.5' }, label),
    ...events.map(ev => h('div', { class: ` px-1.5 py-1 mb-1 text-[10px] font-medium leading-tight ${ev.cls}` }, ev.label))
  ])
}

const MockMessaging = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center gap-2.5 mb-4' }, [
    h('span', { class: 'w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold', style: 'background:#FFD93D;color:#1F1F1E;' }, 'LM'),
    h('span', { class: 'text-sm font-bold' }, 'Léa Martin'),
    h('span', { class: 'w-1.5 h-1.5 bg-emerald-500' })
  ]),
  h('div', { class: 'space-y-2.5 mb-4' }, [
    h('div', { class: 'max-w-[75%] bg-[var(--ui-bg-muted)] px-3.5 py-2 text-[13px]' }, 'Bonjour, je peux vous poser une question sur mon rapport ?'),
    h('div', { class: 'max-w-[75%] ml-auto bg-brand-500 text-black px-3.5 py-2 text-[13px]' }, 'Bien sûr, dites-moi.'),
    h('div', { class: 'max-w-[75%] bg-[var(--ui-bg-muted)] px-3.5 py-2 text-[13px]' }, 'Le brouillon est prêt, je peux le soumettre ?')
  ]),
  h('div', { class: 'flex items-center gap-2 bg-[var(--ui-bg-muted)] pl-4 pr-1.5 py-1.5' }, [
    h('span', { class: 'flex-1 text-[12.5px] text-[var(--ui-text-muted)]' }, 'Écrire un message…'),
    h('span', { class: 'w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-black text-[13px] font-bold shrink-0' }, '➤')
  ])
])

const MockAttendance = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Présences · Léa Martin'),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)]' }, '96 % sur 30 jours')
  ]),
  h('div', { class: 'space-y-2' }, [
    mockAttendanceRow('Lun. 9 juin', 'Présent', 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'),
    mockAttendanceRow('Mar. 10 juin', 'Présent', 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'),
    mockAttendanceRow('Mer. 11 juin', 'Retard', 'bg-[#FFE9A8] text-[#6b4e00]'),
    mockAttendanceRow('Jeu. 12 juin', 'Absent', 'bg-[#FFB4B4] text-[#7a1c1c]'),
    mockAttendanceRow('Ven. 13 juin', 'Excusé', 'bg-[var(--ui-bg-muted)] text-[var(--ui-text-toned)]')
  ])
])

function mockAttendanceRow(date: string, status: string, cls: string) {
  return h('div', { class: 'flex items-center justify-between border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] px-3.5 py-2' }, [
    h('span', { class: 'text-[13px] font-medium' }, date),
    h('span', { class: `font-pixel text-[11px] uppercase tracking-[0.04em] px-2.5 py-1 ${cls}` }, status)
  ])
}

const MockMissions = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Mes missions'),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)]' }, '3 / 7 terminées')
  ]),
  h('div', { class: 'space-y-2.5' }, [
    mockMissionRow('Implémenter le module d\'authentification', 'done'),
    mockMissionRow('Migrer la base vers PostgreSQL 16', 'done'),
    mockMissionRow('Rédiger la doc API', 'doing'),
    mockMissionRow('Mettre en place les tests E2E', 'todo'),
    mockMissionRow('Audit de sécurité', 'todo')
  ])
])

function mockMissionRow(label: string, status: 'todo' | 'doing' | 'done') {
  const map = {
    todo: { icon: '○', cls: 'text-[var(--ui-text-muted)]', badge: 'À faire', badgeCls: 'bg-[var(--ui-bg-muted)] text-[var(--ui-text-toned)]' },
    doing: { icon: '◐', cls: 'text-[var(--ui-text)]', badge: 'En cours', badgeCls: 'bg-[#FFD93D] text-black' },
    done: { icon: '✓', cls: 'text-[var(--ui-text-muted)] line-through', badge: 'Terminée', badgeCls: 'bg-brand-500 text-black' }
  }[status]
  return h('div', { class: 'flex items-center gap-3 border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] px-3.5 py-2.5' }, [
    h('span', { class: `w-5 h-5 flex items-center justify-center text-base shrink-0 ${status === 'done' ? 'text-brand-500' : 'text-[var(--ui-text-muted)]'}` }, map.icon),
    h('span', { class: `flex-1 text-[13.5px] ${map.cls}` }, label),
    h('span', { class: `font-pixel text-[11px] uppercase tracking-[0.04em] px-2.5 py-1 whitespace-nowrap ${map.badgeCls}` }, map.badge)
  ])
}

const MockOffres = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center gap-3 mb-3.5' }, [
    h('div', { class: 'flex-1 bg-[var(--ui-bg-muted)] h-9 flex items-center px-4 text-[13px] text-[var(--ui-text-muted)]' }, '🔍  Développeur, Marketing…')
  ]),
  h('div', { class: 'flex flex-wrap gap-2 mb-4' }, [
    h('span', { class: 'mock-chip mock-chip-active' }, '📍 Paris'),
    h('span', { class: 'mock-chip' }, 'Apprentissage'),
    h('span', { class: 'mock-chip' }, 'Professionnalisation')
  ]),
  h('div', { class: 'space-y-2.5' }, [
    mockOffreRow('Développeur web F/H', 'Capgemini · Paris', 'vue'),
    mockOffreRow('Assistant marketing digital', 'Decathlon · Lille', 'candidate'),
    mockOffreRow('Technicien réseau', 'Orange · Lyon', 'rejetee')
  ])
])

const offreStatutMap: Record<'vue' | 'candidate' | 'rejetee', { label: string, cls: string }> = {
  vue: { label: 'Vue', cls: 'bg-[var(--ui-bg-muted)] text-[var(--ui-text-toned)]' },
  candidate: { label: 'Candidature envoyée', cls: 'bg-brand-500 text-black' },
  rejetee: { label: 'Sans suite', cls: 'bg-[#FFB4B4] text-[#7a1c1c]' }
}

function mockOffreRow(title: string, sub: string, statut: 'vue' | 'candidate' | 'rejetee') {
  const s = offreStatutMap[statut]
  return h('div', { class: 'flex items-center gap-3 border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] px-3.5 py-2.5' }, [
    h('div', { class: 'flex-1 min-w-0' }, [
      h('div', { class: 'text-[13.5px] font-semibold truncate text-[var(--ui-text)]' }, title),
      h('div', { class: 'text-[12px] text-[var(--ui-text-muted)] truncate' }, sub)
    ]),
    h('span', { class: `font-pixel text-[11px] uppercase tracking-[0.04em] px-2.5 py-1 whitespace-nowrap shrink-0 ${s.cls}` }, s.label)
  ])
}

const MockTutor = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'text-sm font-bold mb-4' }, 'Mon tuteur'),
  h('div', { class: 'flex items-center gap-3.5 border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-4 mb-4' }, [
    h('span', { class: 'w-11 h-11 flex items-center justify-center text-[13px] font-bold shrink-0', style: 'background:#B4E1FF;color:#1a4a6e;' }, 'JD'),
    h('div', { class: 'min-w-0' }, [
      h('div', { class: 'text-[14px] font-bold truncate' }, 'Julien Dupont'),
      h('div', { class: 'text-[12px] text-[var(--ui-text-muted)] truncate' }, 'julien.dupont@exemple.fr'),
      h('div', { class: 'text-[11px] text-[var(--ui-text-dimmed)]' }, 'Tuteur depuis le 12/09')
    ])
  ]),
  h('div', { class: 'flex gap-2' }, [
    h('span', { class: 'mock-chip' }, '💬 Messagerie'),
    h('span', { class: 'mock-chip' }, '📅 Mes visites')
  ])
])

const MockCourses = () => h('div', { class: 'mockup-frame p-5 sm:p-7' }, [
  h('div', { class: 'flex items-center justify-between mb-4' }, [
    h('span', { class: 'text-sm font-bold' }, 'Mes cours'),
    h('span', { class: 'text-[11px] text-[var(--ui-text-muted)]' }, 'I2 Software Engineering')
  ]),
  h('div', { class: 'grid grid-cols-2 gap-3 mb-4' }, [
    mockCourseSession('Architectures Web', 'Jeu. 12 juin · 9h'),
    mockCourseSession('Bases de données', 'Ven. 13 juin · 14h'),
    mockCourseSession('DevOps & CI/CD', 'Lun. 16 juin · 9h'),
    mockCourseSession('Sécurité applicative', 'Mar. 17 juin · 10h')
  ]),
  h('div', { class: ' bg-[var(--ui-bg-muted)] p-3.5' }, [
    h('div', { class: 'text-[11px] text-[var(--ui-text-muted)] mb-1.5' }, 'Mes notes · Architectures Web'),
    h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] mb-1.5' }),
    h('div', { class: 'h-2 bg-[var(--ui-bg-accented)] w-[75%]' })
  ])
])

function mockCourseSession(title: string, when: string) {
  return h('div', { class: ' border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-3.5' }, [
    h('div', { class: 'text-[13.5px] font-semibold mb-0.5 text-[var(--ui-text)]' }, title),
    h('div', { class: 'text-[11.5px] text-[var(--ui-text-muted)]' }, when)
  ])
}

// ============== GROUPES DE FONCTIONNALITÉS ==============

interface Feature {
  id: string
  title: string
  description: string
  audiences: Audience[]
  mockup: ReturnType<typeof MockDashboard> extends infer R ? () => R : never
  bullets?: string[]
}
interface Group {
  id: string
  title: string
  audiences: Audience[]
  features: Feature[]
}

const groups: Group[] = [
  {
    id: 'piloter',
    title: 'Piloter ses alternants',
    audiences: ['tutor'],
    features: [
      {
        id: 'dashboard',
        title: 'Tableau de bord des alternants',
        description: 'Alternants et stagiaires dans une seule vue. Tu vois en quelques secondes qui est à jour et qui a besoin de toi.',
        audiences: ['tutor'],
        mockup: MockDashboard,
        bullets: [
          'Vue cartes ou vue tableau, au choix',
          'Niveau de risque affiché sur chaque fiche',
          'Dossier complet par apprenant, livret inclus'
        ]
      },
      {
        id: 'alerts',
        title: 'Alertes de décrochage',
        description: "Alternup calcule un score de risque par alternant et te dit qui regarder en premier, sans que tu aies à éplucher ton groupe.",
        audiences: ['tutor'],
        mockup: MockAlerts,
        bullets: [
          'Assiduité sur 30 jours et notes récentes comparées à la période précédente',
          'Rapport en retard, rapport à revoir, dernière activité sur le compte',
          "Fil de notifications et rappels dans l'application"
        ]
      },
      {
        id: 'livret',
        title: "Livret de l'alternant",
        description: 'Une page par apprenant : missions, visites, rapports, bulletins, compétences, présences. Ce que tu ouvres avant un entretien.',
        audiences: ['tutor'],
        mockup: MockLivret
      },
      {
        id: 'annonces',
        title: 'Annonces',
        description: "Un message à tes alternants d'un coup, lisible dans leur espace plutôt que noyé dans leurs mails.",
        audiences: ['tutor'],
        mockup: MockAnnonce,
        bullets: [
          'Diffusion aux alternants que tu choisis',
          'Épinglage des annonces importantes',
          'Suivi des lectures'
        ]
      },
      {
        id: 'invitations',
        title: 'Invitations et rattachement',
        description: "Tu génères un lien d'invitation, tu le transmets, l'apprenant rejoint ton espace avec le bon rôle. Il peut aussi créer son compte seul et être rattaché ensuite.",
        audiences: ['tutor'],
        mockup: MockInvitation,
        bullets: [
          'Lien d\'invitation à usage unique, révocable',
          'Rôles Alternant et Stagiaire pris en charge',
          'Attribution et retrait des apprenants suivis'
        ]
      }
    ]
  },
  {
    id: 'suivi',
    title: 'Visites, rapports et bulletins',
    audiences: ['tutor', 'learner'],
    features: [
      {
        id: 'visits',
        title: 'Visites tuteur planifiées et tracées',
        description: "Chaque visite est planifiée, documentée et archivée. Six mois plus tard, tu retrouves ce qui s'était dit.",
        audiences: ['tutor', 'learner'],
        mockup: MockVisit,
        bullets: [
          'Planification et rattachement au calendrier',
          'Compte rendu conservé avec la visite',
          'Historique complet par alternant'
        ]
      },
      {
        id: 'reports',
        title: 'Rapports d\'étape en ligne',
        description: "L'alternant rédige son rapport dans Alternup, le tuteur le relit et le valide. Plus de pièce jointe en version 3 finale bis.",
        audiences: ['tutor', 'learner'],
        mockup: MockReport,
        bullets: [
          "Brouillon sauvegardé, soumission quand c'est prêt",
          'Relecture, demande de reprise et retours du tuteur',
          'Signature électronique du rapport validé'
        ]
      },
      {
        id: 'bulletins',
        title: 'Bulletins et périodes',
        description: 'Les notes de la période, réunies dans un bulletin consultable et signable des deux côtés.',
        audiences: ['tutor', 'learner'],
        mockup: MockBulletin,
        bullets: [
          'Périodes de bulletin définies par le tuteur',
          'Consultation par l\'apprenant dans son espace',
          'Signature électronique du bulletin'
        ]
      }
    ]
  },
  {
    id: 'competences',
    title: 'Compétences et progression',
    audiences: ['tutor', 'learner'],
    features: [
      {
        id: 'skills',
        title: 'Grilles de compétences',
        description: "Tu construis tes domaines et tes compétences, puis tu évalues au fil du parcours plutôt qu'en catastrophe en fin de semestre.",
        audiences: ['tutor', 'learner'],
        mockup: MockSkills,
        bullets: [
          'Domaines et compétences créés par le tuteur',
          'Évaluations datées, progression visible dans le temps',
          'Même lecture côté tuteur et côté apprenant'
        ]
      },
      {
        id: 'evolution',
        title: 'Mon évolution',
        description: "Une page qui répond à la seule question que se pose un alternant : est-ce que j'avance ?",
        audiences: ['learner'],
        mockup: MockEvolution,
        bullets: [
          'Moyenne générale et taux de présence',
          'Missions réalisées et compétences acquises',
          'Rapports soumis et validés'
        ]
      }
    ]
  },
  {
    id: 'quotidien',
    title: 'Le quotidien partagé',
    audiences: ['tutor', 'learner'],
    features: [
      {
        id: 'calendar',
        title: 'Calendrier partagé',
        description: 'Visites, sessions de cours et échéances tombent dans le même calendrier, déplaçable à la souris.',
        audiences: ['tutor', 'learner'],
        mockup: MockCalendar,
        bullets: [
          'Glisser-déposer et redimensionnement des créneaux',
          'Vues jour, semaine, mois et liste',
          'Événements visibles des deux côtés'
        ]
      },
      {
        id: 'messaging',
        title: 'Messagerie intégrée',
        description: 'Un fil de discussion entre le tuteur et son apprenant, attaché au dossier plutôt qu\'éparpillé entre trois applications.',
        audiences: ['tutor', 'learner'],
        mockup: MockMessaging,
        bullets: [
          'Conversations tuteur ↔ apprenant',
          'Historique conservé avec le dossier',
          'Notification à la réception'
        ]
      },
      {
        id: 'attendance',
        title: 'Présences et assiduité',
        description: "L'assiduité se suit au fil de l'eau, se corrige quand c'est justifié, et se relit d'un coup d'œil.",
        audiences: ['tutor', 'learner'],
        mockup: MockAttendance,
        bullets: [
          'Saisie des présences et des absences',
          'Corrections et régularisations tracées',
          "Assiduité consultable par l'apprenant"
        ]
      },
      {
        id: 'missions',
        title: 'Projets et missions',
        description: 'Côté tuteur : créer des projets, les affecter, suivre les avancées. Côté apprenant : à faire, en cours, terminée, et une trace de ce qui a été appris.',
        audiences: ['tutor', 'learner'],
        mockup: MockMissions
      },
      {
        id: 'notifications',
        title: 'Notifications et rappels',
        description: 'Échéances, retours sur les rendus, points à programmer : un fil unique dans l\'application, côté tuteur comme côté apprenant.',
        audiences: ['tutor', 'learner'],
        mockup: MockNotifications
      }
    ]
  },
  {
    id: 'alternant',
    title: 'Espace alternant et stagiaire',
    audiences: ['learner'],
    features: [
      {
        id: 'offres',
        title: "Veille d'offres d'alternance",
        description: 'Les offres publiées sur La Bonne Alternance, récupérées chaque nuit et rangées dans ton espace.',
        audiences: ['learner'],
        mockup: MockOffres,
        bullets: [
          'Mise à jour automatique toutes les nuits',
          'Recherche par intitulé ou entreprise, filtres par lieu et type de contrat',
          'Trois statuts de candidature par offre : vue, candidature envoyée, sans suite',
          'Offres expirées écartées par défaut',
          'Aucune donnée personnelle collectée : uniquement des offres publiées'
        ]
      },
      {
        id: 'tuteur',
        title: 'Mon tuteur',
        description: 'Qui te suit, depuis quand, et comment le joindre. Une page, pas une recherche dans tes mails.',
        audiences: ['learner'],
        mockup: MockTutor,
        bullets: [
          'Fiche du ou des tuteurs rattachés',
          'Accès direct à la messagerie',
          'Raccourci vers tes visites'
        ]
      },
      {
        id: 'courses',
        title: 'Cours et notes personnelles',
        description: 'Les sessions de ta formation, avec tes notes rattachées à la bonne séance.',
        audiences: ['learner'],
        mockup: MockCourses,
        bullets: [
          'Sessions de cours créées par le tuteur',
          'Notes personnelles par session, modifiables',
          'Rattachement au calendrier'
        ]
      }
    ]
  }
]

const featureCount = groups.reduce((n, g) => n + g.features.length, 0)

// Le numéro de rubrique (« 01 ») suit l'ordre complet, pas l'ordre filtré : il
// ne change pas quand on bascule de profil.
const visibleGroups = computed(() =>
  groups
    .map((g, i) => ({
      ...g,
      index: String(i + 1).padStart(2, '0'),
      features: g.features.filter(f =>
        activeCategory.value === 'all' || f.audiences.includes(activeCategory.value as Audience)
      )
    }))
    .filter(g => g.features.length > 0)
)

// Apparition au scroll : même comportement que pages/index.vue (respect de
// prefers-reduced-motion inclus), étendu à toutes les sections de cette page.
// Les blocs `[data-reveal]` naissent en `opacity: 0` : tout élément que
// l'observateur ne voit jamais reste invisible. Un changement de filtre
// remplace les articles (nouveaux nœuds DOM), il faut donc ré-observer après
// chaque re-rendu — sinon retour sur « Toutes » = page vide.
let io: IntersectionObserver | null = null

function revealAll() {
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)')
  if (!io) {
    targets.forEach(el => el.classList.add('is-visible'))
    return
  }
  targets.forEach(el => io!.observe(el))
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          io?.unobserve(entry.target)
        }
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' })
  }
  revealAll()
})

onUnmounted(() => io?.disconnect())

watch(activeCategory, () => nextTick(revealAll))
</script>

<style scoped>
/* ─── Apparition au scroll : par paliers, sans glissement ─── */
[data-reveal] {
  opacity: 0;
  transition: opacity 0.4s steps(4, end) var(--d, 0s);
}
[data-reveal].is-visible {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  [data-reveal] {
    opacity: 1;
    transition: none;
  }
}

/* Quadrillage du bloc titre : s'efface vers le bas et vers la gauche pour
   laisser le titre lisible. */
.hero-cells {
  position: absolute;
  inset: 0;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to left, #000 20%, transparent 75%);
  mask-image: linear-gradient(to left, #000 20%, transparent 75%);
}

/* ─── Filtres : cellules, comme les liens de la nav ─── */
.flt {
  display: inline-flex;
  align-items: center;
  flex: none;
  height: 100%;
  padding: 0 20px;
  border-right: 1px solid var(--ui-border);
  font-size: 15px;
  white-space: nowrap;
  color: var(--ui-text);
  transition: background-color 0.15s;
}
.flt:hover {
  background: var(--ui-bg-elevated);
}
.flt:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}
.flt.on {
  background: var(--ui-primary);
  color: var(--px-ink);
}

/* Mot barré : un trait droit, épais, rouge. */
.strike {
  position: relative;
  display: inline-block;
  white-space: nowrap;
}
.strike::after {
  content: '';
  position: absolute;
  left: -0.06em;
  right: -0.06em;
  top: 54%;
  height: 0.09em;
  background: var(--ui-error);
}

/* ─── Panneau sombre (CTA) : quadrillage ton sur ton ─── */
.dark-panel {
  --ui-border: #2e2e2c;
  --ui-border-accented: #4a4a48;
  background-color: #1f1f1e;
}
.dark .dark-panel {
  --ui-border: #262625;
  --ui-border-accented: #3a3a39;
  background-color: var(--ui-bg-muted);
}
/* Croix du mot encadré : blanches, le panneau est sombre dans les deux thèmes. */
.dark-panel .px-mark::before {
  --c: linear-gradient(#fff, #fff);
}

.mock-code {
  font-family: var(--font-mono);
  font-size: 0.85em;
  background: var(--ui-bg-elevated);
  border: 1px solid var(--ui-border);
  color: var(--ui-text);
  padding: 0.1em 0.4em;
}

/* ─── Maquettes ───
   Rendues par des composants fonctionnels (h()) : leurs nœuds internes ne
   portent pas l'attribut de portée de cette page, d'où `:deep()`. */
.mock :deep(.mockup-frame) {
  background: var(--ui-bg-elevated);
  border: 1px solid var(--ui-border);
  border-radius: 10px;
  overflow: hidden;
}
.mock :deep(.mockup-toolbar) {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid var(--ui-border);
  background: var(--ui-bg-muted);
}
.mock :deep(.mockup-dot) {
  width: 8px;
  height: 8px;
  margin-right: 5px;
  border-radius: 50%;
  background: var(--ui-border-accented);
}
.mock :deep(.mockup-dot.bg-brand-500) {
  background: var(--color-brand-500);
}
.mock :deep(.mock-chip) {
  display: inline-flex;
  align-items: center;
  padding: 4px 9px;
  border: 1px solid var(--ui-border);
  border-radius: 7px;
  background: var(--ui-bg);
  font-family: var(--font-pixel);
  font-size: 12px;
  line-height: 1.4;
  white-space: nowrap;
  color: var(--ui-text-toned);
}
.mock :deep(.mock-chip-active) {
  border-color: var(--color-brand-500);
  background: var(--color-brand-500);
  color: #000;
}
</style>
