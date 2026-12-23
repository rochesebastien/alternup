<script setup lang="ts">
const { user } = useUserSession()

// --- Types ------------------------------------------------------------------
interface CompetencyCell {
  id: string
  label: string
  level: string | null
  comment: string | null
}

interface CompetencyMapDomain {
  id: string
  label: string
  progress: number | null
  competencies: CompetencyCell[]
}

interface CompetencyMap {
  domains: CompetencyMapDomain[]
  overall: number | null
}

const emptyMap = (): CompetencyMap => ({ domains: [], overall: null })

const { data: learnerMap } = await useFetch<CompetencyMap>(
  () => `/api/users/${user.value?.id ?? ''}/competencies`,
  {
    default: emptyMap,
    immediate: !!user.value?.id
  }
)
</script>

<template>
  <div>
    <PageHeader title="Compétences" subtitle="Votre progression par domaine.">
      <template v-if="learnerMap.overall != null" #aside>
        <p class="font-display text-5xl leading-none font-medium tracking-tight">{{ learnerMap.overall }}&nbsp;%</p>
        <p class="mt-2 text-[15px] text-muted">Progression globale</p>
      </template>
    </PageHeader>

    <EmptyState
      v-if="!learnerMap.domains.length"
      class="border-t-0 border-b"
      text="Votre tuteur n'a pas encore défini de référentiel de compétences."
      icon="target"
    />
    <section v-for="domain in learnerMap.domains" :key="domain.id" class="app-x grid gap-x-10 gap-y-5 border-b py-7 lg:grid-cols-[260px_1fr]">
      <div>
        <h2 class="text-[22px] leading-[1.15] font-medium">{{ domain.label }}</h2>
        <p class="mt-3 mb-2 text-[15px] text-muted">{{ domain.progress != null ? `${domain.progress} % acquis` : 'Pas encore évalué' }}</p>
        <div class="h-2 bg-accented" aria-hidden="true">
          <div class="h-full bg-primary" :style="{ width: `${domain.progress ?? 0}%` }" />
        </div>
      </div>
      <ul class="divide-y">
        <li v-for="c in domain.competencies" :key="c.id" class="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
          <div class="min-w-0">
            <p class="text-base font-medium">{{ c.label }}</p>
            <p v-if="c.comment" class="text-[15px] text-muted">{{ c.comment }}</p>
          </div>
          <CompetencyLevelBadge :level="c.level" />
        </li>
      </ul>
    </section>
  </div>
</template>
