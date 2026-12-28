<template>
  <div ref="root" class="motion-wait">
    <!-- ============== HERO ============== -->
    <section class="relative min-h-[850px] overflow-hidden border-b sm:min-h-[760px] lg:min-h-[720px]">
      <!-- Traits de construction : la verticale prolonge le bord de la cellule du
           logo (x = 144,5) et le cercle retombe sous le bord d'« Apprenants »
           (144,5 + 370 = 514,5). Voir les largeurs fixes de SiteHeader. -->
      <div class="hidden lg:block" aria-hidden="true">
        <svg class="absolute inset-0 size-full" fill="none" stroke="var(--ui-border)">
          <path data-trace d="M144.5 0v900M0 240.5h144.5" />
          <circle data-trace cx="144.5" cy="-.5" r="370" />
        </svg>
        <span data-node class="px-node top-[238px] left-[142px]" />
        <span data-node class="px-node top-[367px] left-[142px]" />
      </div>

      <div class="relative flex flex-col items-center px-5 pt-16 text-center lg:px-10 lg:pt-26">
        <p data-intro class="px-label flex items-center gap-2.5 !text-[var(--ui-text)]">
          <span class="px-bullet" aria-hidden="true" />
          Créé par un alternant pour les alternants
        </p>
        <h1 data-intro class="t-hero mt-5 max-w-[340px] sm:max-w-[980px] lg:mt-7">
          Le suivi d’alternance mérite <span class="px-mark">mieux</span> qu’un Excel.
        </h1>
        <p data-intro class="mt-5 max-w-[560px] text-base text-pretty text-muted lg:mt-7 lg:text-lg">
          Alternup réunit les visites, les rapports, les notes et les messages entre un
          tuteur et son alternant.
        </p>
        <div data-intro class="mt-6 flex flex-wrap justify-center gap-3 lg:mt-7">
          <SiteButton :to="entry.to">{{ entry.label }}</SiteButton>
          <SiteButton to="/features" variant="secondary">Voir les fonctionnalités</SiteButton>
        </div>
      </div>

      <PixelStairs
        class="!absolute right-0 bottom-0 [--u:62px] lg:hidden"
        :steps="[1, 1, 2, 2, 3]"
        :colors="['#FFF780', '#F9EA1A', '#F1DE02']"
        :icons="[{ name: 'notebook', step: 0 }, { name: 'briefcase', step: 2 }, { name: 'graduation-cap', step: 4 }]"
      />
      <div class="hidden [--u:92px] lg:block">
        <PixelStairs
          class="!absolute right-0 bottom-0"
          :steps="[1, 2, 3, 4]"
          :icons="[{ name: 'calender', step: 0 }, { name: 'notebook', step: 1 }, { name: 'briefcase', step: 2 }, { name: 'graduation-cap', step: 3 }]"
        />
        <PixelStairs
          class="!absolute bottom-0 left-0"
          :steps="[2, 1]"
          :colors="['#F1DE02', '#FFF780']"
          :icons="[{ name: 'message-dots', step: 0 }, { name: 'book-bookmark', step: 1 }]"
        />
      </div>
    </section>

    <SiteCompare />

    <!-- ============== FONCTIONNALITÉS ============== -->
    <section>
      <div class="border-b px-5 pt-14 pb-7 lg:px-10 lg:pt-26 lg:pb-10">
        <h2 data-reveal class="t-section">Votre dossier vous suit jusqu’à votre diplôme</h2>
      </div>
      <div class="xl:grid xl:grid-cols-[280px_minmax(0,1fr)]">
        <div class="hidden p-10 xl:block">
          <SiteIndex
            label="Dans cette section"
            class="sticky top-[97px]"
            :items="highlights.map(({ id, index }) => ({ id, label: index }))"
          />
        </div>
        <div class="xl:border-l">
          <article
            v-for="item in highlights"
            :id="item.id"
            :key="item.id"
            class="flex scroll-mt-14 flex-col border-b lg:flex-row lg:even:flex-row-reverse"
          >
            <div class="flex flex-col items-start justify-between gap-5 px-5 py-7 lg:flex-[1_1_260px] lg:p-10">
              <div data-reveal>
                <h3 class="text-[26px] leading-[1.18] font-medium text-balance lg:text-[32px]">{{ item.title }}</h3>
                <p class="mt-3 text-pretty text-muted">{{ item.text }}</p>
              </div>
              <SiteButton data-reveal :to="`/features#${item.target}`" variant="secondary">{{ item.link }}</SiteButton>
            </div>
            <div class="flex min-w-0 lg:flex-[2.1_1_420px] lg:p-10">
              <SitePanel data-reveal="wipe" :seed="item.seed" :tone="item.tone" class="min-h-[300px] flex-1 lg:min-h-[380px]">
                <SiteMock :name="item.mock" />
              </SitePanel>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ============== DEUX ESPACES ============== -->
    <section>
      <div class="flex flex-wrap items-end justify-between gap-5 border-b px-5 pt-14 pb-7 lg:px-10 lg:pt-26 lg:pb-10">
        <h2 data-reveal class="t-section">Chacun a son espace</h2>
        <p data-reveal class="max-w-[380px] text-pretty text-muted">Le tuteur et l’apprenant consultent le même dossier.</p>
      </div>
      <div class="flex flex-col gap-5 border-b p-5 lg:gap-10 lg:p-10">
        <div v-for="space in spaces" :key="space.title">
          <h3 data-reveal class="mb-4 flex items-center gap-2.5 font-sans text-base font-medium tracking-normal">
            <span class="px-bullet" aria-hidden="true" />
            {{ space.title }}
          </h3>
          <ul class="grid gap-px border bg-[var(--ui-border)] sm:grid-cols-2 xl:grid-cols-4">
            <li
              v-for="tile in space.tiles"
              :key="tile.title"
              class="relative flex min-h-[190px] flex-col justify-between gap-7 bg-muted p-5 first-tab lg:min-h-[250px] lg:p-7"
            >
              <PixelIcon data-reveal :name="tile.icon" :size="48" />
              <div data-reveal>
                <h4 class="font-display text-xl leading-[1.18] font-medium tracking-[-0.025em]">{{ tile.title }}</h4>
                <p class="mt-2 text-[15px] text-pretty text-muted lg:min-h-[45px]">{{ tile.text }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- ============== VEILLE D'OFFRES ============== -->
    <!-- Bandeau sombre dans les deux thèmes : ses couleurs sont fixes. -->
    <section class="offers on-ink">
      <div class="flex flex-wrap items-end justify-between gap-6 px-5 pt-14 pb-7 lg:px-10 lg:pt-18 lg:pb-10">
        <h2 data-reveal class="t-section max-w-[700px]">Trouvez votre prochaine alternance</h2>
        <SiteButton data-reveal :to="offersLink" variant="brand" class="focus-visible:ring-white focus-visible:ring-offset-[#161615]">
          Voir les offres
        </SiteButton>
      </div>
      <div class="border-y lg:px-10">
        <ul class="grid lg:grid-cols-3 lg:border-x">
          <li
            v-for="point in offerPoints"
            :key="point.title"
            class="flex min-h-[200px] flex-col justify-between gap-8 border-t px-5 py-7 first:border-t-0 lg:min-h-[300px] lg:border-t-0 lg:border-l lg:p-10 lg:first:border-l-0"
          >
            <PixelIcon data-reveal :name="point.icon" :size="48" />
            <div data-reveal>
              <h3 class="text-2xl leading-[1.18] font-medium text-balance">{{ point.title }}</h3>
              <p class="mt-2.5 text-pretty text-muted lg:min-h-12">{{ point.text }}</p>
            </div>
          </li>
        </ul>
      </div>
      <p class="px-label px-5 py-5 lg:px-10">Offres issues de La Bonne Alternance</p>
    </section>

    <SiteCta />
  </div>
</template>

<script setup lang="ts">
import { Role } from '~/shared/utils/enums'
import type { PixelIconName } from '~/shared/utils/pixels'

definePageMeta({ auth: false })
useHead({ title: 'Alternup, le suivi d’alternance et de stage' })

const { entry, user } = useAccountEntry()

useSiteMotion(useTemplateRef<HTMLElement>('root'))

// Un visiteur passe par la connexion, puis arrive sur les offres.
const offersLink = computed(() => (user.value?.role === Role.Tutor ? '/tuteur/offres' : '/alternant/offres'))

const highlights = [
  {
    id: 'vue-d-ensemble',
    index: 'Vue d’ensemble',
    title: 'Retrouvez tous vos alternants sur une page',
    text: 'Chaque fiche indique qui a besoin de votre attention.',
    link: 'Le tableau de bord',
    target: 'tableau-de-bord',
    mock: 'roster',
    seed: 3,
    tone: 'yellow'
  },
  {
    id: 'signaux',
    index: 'Signaux',
    title: 'Repérez un alternant en difficulté',
    text: 'Alternup calcule un score à partir des absences, des notes et des rapports en retard.',
    link: 'Les alertes',
    target: 'alertes',
    mock: 'risk',
    seed: 9,
    tone: 'ink'
  },
  {
    id: 'echanges',
    index: 'Échanges',
    title: 'Écrivez directement à votre tuteur',
    text: 'Vous fixez le prochain point dans le calendrier partagé.',
    link: 'La messagerie',
    target: 'messagerie',
    mock: 'chat',
    seed: 17,
    tone: 'pale'
  },
  {
    id: 'evolution',
    index: 'Progression',
    title: 'Suivez votre progression',
    text: 'Une page regroupe vos notes, vos présences, vos missions et vos compétences.',
    link: 'Mon évolution',
    target: 'evolution',
    mock: 'evolution',
    seed: 23,
    tone: 'yellow'
  }
] as const

interface Tile { icon: PixelIconName; title: string; text: string }

const spaces: { title: string; tiles: Tile[] }[] = [
  {
    title: 'Pour les tuteurs',
    tiles: [
      { icon: 'exclamation-triangle', title: 'Alertes de décrochage', text: 'Un score vous indique qui appeler cette semaine.' },
      { icon: 'book-bookmark', title: 'Livret de l’alternant', text: 'Vous relisez tout le dossier avant un entretien.' },
      { icon: 'location-pin', title: 'Visites tuteur', text: 'Vous planifiez vos visites et rédigez vos comptes rendus.' },
      { icon: 'notebook', title: 'Rapports signés', text: 'Vous relisez et signez les rapports en ligne.' }
    ]
  },
  {
    title: 'Pour les alternants et stagiaires',
    tiles: [
      { icon: 'moon', title: 'Veille d’offres', text: 'Vous consultez les offres du jour.' },
      { icon: 'trending', title: 'Mon évolution', text: 'Vous voyez l’évolution de vos notes.' },
      { icon: 'briefcase', title: 'Missions', text: 'Vous suivez l’avancement de vos missions.' },
      { icon: 'message-dots', title: 'Mon tuteur', text: 'Vous savez qui vous suit et comment le joindre.' }
    ]
  }
]

const offerPoints: Tile[] = [
  { icon: 'moon', title: 'Des offres à jour chaque matin', text: 'Alternup récupère les nouvelles annonces pendant la nuit.' },
  { icon: 'briefcase', title: 'Une recherche selon vos critères', text: 'Vous filtrez par ville, par contrat ou par date.' },
  { icon: 'check-list', title: 'Le suivi de vos candidatures', text: 'Vous notez où vous en êtes pour chaque offre.' }
]
</script>

<style scoped>
.offers {
  --ui-text-muted: #ababa8;
  --border: #343432;
  background: #161615;
  color: #fff;
}
</style>
