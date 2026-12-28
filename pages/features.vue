<template>
  <div>
    <section class="grid border-b lg:grid-cols-[minmax(0,2.2fr)_minmax(300px,1fr)]">
      <div class="px-5 pt-20 pb-8 lg:px-10 lg:pt-[150px] lg:pb-10">
        <h1 class="t-page">Tout ce que vous pouvez faire avec Alternup</h1>
      </div>
      <div class="flex flex-col items-start justify-end gap-6 border-t bg-muted px-5 py-8 lg:border-t-0 lg:border-l lg:p-10">
        <p class="text-lg leading-[1.4] font-medium">Le compte est gratuit.</p>
        <SiteButton :to="entry.to">{{ entry.label }}</SiteButton>
      </div>
    </section>

    <!-- Le profil vit dans l'URL : la barre du haut et le pied de page y renvoient. -->
    <div class="flex h-14 items-stretch justify-between gap-6 border-b">
      <nav aria-label="Filtrer par profil" class="flex overflow-x-auto">
        <NuxtLink
          v-for="item in FEATURE_PROFILES"
          :key="item.id"
          :to="{ query: item.id === 'toutes' ? {} : { profil: item.id } }"
          replace
          :aria-current="item.id === profile ? 'true' : undefined"
          class="relative flex shrink-0 items-center border-r px-4 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6 lg:first:pl-10"
          :class="item.id === profile ? 'px-tab bg-muted text-default' : 'text-muted hover:text-default'"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <p class="px-label hidden items-center pr-10 md:flex" role="status">{{ count }} résultats</p>
    </div>

    <div class="xl:grid xl:grid-cols-[280px_minmax(0,1fr)]">
      <div class="hidden p-10 xl:block">
        <SiteIndex
          label="Rubriques"
          class="sticky top-[97px]"
          :items="groups.map(({ id, title }) => ({ id, label: title }))"
        />
      </div>

      <div class="xl:border-l">
        <section v-for="group in groups" :id="group.id" :key="group.id" class="group scroll-mt-14">
          <div class="border-b px-5 pt-14 pb-7 group-first:pt-10 lg:px-10 lg:pt-22 lg:pb-8">
            <h2 class="text-[34px] leading-[1.08] font-medium text-balance lg:text-[44px]">{{ group.title }}</h2>
          </div>
          <div class="grid gap-px border-b bg-[var(--ui-border)] lg:grid-cols-2">
            <!-- Nombre impair : la première prend toute la largeur, aucune case vide. -->
            <article
              v-for="(feature, i) in group.features"
              :id="feature.id"
              :key="feature.id"
              class="flex min-w-0 scroll-mt-14 flex-col justify-between gap-7 bg-[var(--ui-bg)] px-5 py-7 lg:px-10 lg:py-8"
              :class="{ 'lg:col-span-2': i === 0 && group.features.length % 2 === 1 }"
            >
              <div>
                <h3 class="text-2xl leading-[1.18] font-medium text-balance">{{ feature.title }}</h3>
                <p class="mt-2.5 max-w-[520px] text-pretty text-muted">{{ feature.text }}</p>
              </div>
              <SitePanel
                v-if="VISUALS[feature.id]"
                v-bind="VISUALS[feature.id]!.panel"
                class="min-h-[280px] lg:min-h-[320px]"
              >
                <SiteMock v-if="VISUALS[feature.id]!.mock" :name="VISUALS[feature.id]!.mock!" />
                <PixelIcon v-else-if="VISUALS[feature.id]!.icon" :name="VISUALS[feature.id]!.icon!" :size="120" />
              </SitePanel>
            </article>
          </div>
        </section>
      </div>
    </div>

    <SiteCta />
  </div>
</template>

<script setup lang="ts">
import type { MosaicTone, PixelIconName } from '~/shared/utils/pixels'
import { FEATURE_PROFILES, featureGroupsFor, profileFromQuery } from '~/shared/utils/site-features'
import type SiteMock from '~/components/site/SiteMock.vue'

definePageMeta({ auth: false })
useHead({ title: 'Fonctionnalités - Alternup' })

const route = useRoute()
const { entry } = useAccountEntry()

const profile = computed(() => profileFromQuery(route.query.profil))
const groups = computed(() => featureGroupsFor(profile.value))
const count = computed(() => groups.value.reduce((sum, group) => sum + group.features.length, 0))

interface Visual {
  panel: { seed: number; tone?: MosaicTone }
  mock?: InstanceType<typeof SiteMock>['$props']['name']
  icon?: PixelIconName
}

/** Illustration de certaines fonctionnalités, par identifiant. */
const VISUALS: Record<string, Visual | undefined> = {
  'tableau-de-bord': { panel: { seed: 31 }, mock: 'roster' },
  alertes: { panel: { seed: 32, tone: 'ink' }, mock: 'risk' },
  livret: { panel: { seed: 33, tone: 'pale' }, icon: 'book-bookmark' },
  visites: { panel: { seed: 34, tone: 'pale' }, mock: 'visits' },
  rapports: { panel: { seed: 35 }, icon: 'notebook' },
  bulletins: { panel: { seed: 36, tone: 'ink' }, icon: 'graduation-cap' },
  competences: { panel: { seed: 37, tone: 'ink' }, icon: 'trophy' },
  evolution: { panel: { seed: 38 }, mock: 'evolution' },
  calendrier: { panel: { seed: 39 }, mock: 'calendar' },
  offres: { panel: { seed: 40, tone: 'ink' }, mock: 'offers' }
}
</script>
