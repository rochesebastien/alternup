<template>
  <!-- Extraits d'interface du site public : contenu fictif, rien n'est cliquable. -->
  <div class="w-full text-left" :class="WIDTHS[name]" aria-hidden="true">
    <div v-if="name === 'chat'" class="flex flex-col gap-2.5 text-[14.5px] leading-[1.4]">
      <p class="site-card max-w-[82%] self-start rounded-lg px-3.5 py-3">
        Je bloque sur la recette du portail, on peut en parler demain&nbsp;?
      </p>
      <p class="max-w-[82%] self-end rounded-lg bg-[var(--px-ink)] px-3.5 py-3 text-white">
        Oui. Je te cale 30&nbsp;min à 10&nbsp;h.
      </p>
      <div class="site-card flex items-center gap-3 self-start rounded-lg px-3.5 py-3">
        <PixelIcon name="calender" :size="24" />
        <p>
          <strong class="block font-semibold">Point de suivi</strong>
          <span class="text-muted">Demain, 10&nbsp;h à 10&nbsp;h&nbsp;30</span>
        </p>
      </div>
    </div>

    <div v-else class="site-card overflow-hidden rounded-lg">
      <template v-if="name === 'roster'">
        <p class="flex items-center gap-2.5 px-4 py-3.5 text-sm text-muted">
          <Icon name="i-pixel-search" class="size-[15px]" />
          Rechercher un alternant
        </p>
        <div v-for="(row, i) in ROSTER" :key="row.name" class="flex items-center gap-3 border-t px-4 py-3">
          <span class="mock-avatar size-8 text-[11.5px]" :class="{ 'mock-avatar--on': i === 0 }">{{ row.initials }}</span>
          <span class="min-w-0 flex-1 truncate text-[14.5px] font-medium">{{ row.name }}</span>
          <Badge :variant="row.tone">{{ row.status }}</Badge>
        </div>
      </template>

      <template v-else-if="name === 'risk'">
        <div class="flex items-center gap-3 p-4">
          <span class="mock-avatar mock-avatar--on size-9 text-[13px]">KD</span>
          <p class="min-w-0 flex-1 leading-[1.4]">
            <strong class="block text-[15px] font-semibold">Kevin Dubois</strong>
            <span class="text-[13px] text-muted">Signaux sur 30&nbsp;jours</span>
          </p>
          <Badge variant="destructive">Alerte · 62</Badge>
        </div>
        <p v-for="reason in RISK" :key="reason" class="flex items-center gap-3 border-t px-4 py-3 text-sm leading-[1.4]">
          <span class="px-bullet" />
          {{ reason }}
        </p>
      </template>

      <div v-else-if="name === 'evolution'" class="flex flex-col gap-4 p-5">
        <div v-for="metric in EVOLUTION" :key="metric.label" class="text-sm">
          <p class="mb-1.5 flex justify-between gap-2">
            {{ metric.label }}
            <strong class="font-semibold">{{ metric.value }}</strong>
          </p>
          <div class="h-2 overflow-hidden rounded-full bg-accented">
            <div class="h-full rounded-full bg-inverted" :style="{ width: `${metric.share}%` }" />
          </div>
        </div>
      </div>

      <!-- Sur mobile, trois jours sur cinq : les libellés tiennent sans se couper. -->
      <div v-else-if="name === 'calendar'" class="grid grid-cols-3 sm:grid-cols-5">
        <div v-for="day in WEEK" :key="day.label" class="min-h-[150px] border-l px-2.5 py-3 text-[13px] first:border-l-0 max-sm:[&:nth-child(even)]:hidden">
          <span class="text-muted">{{ day.label }}</span>
          <p
            v-if="day.event"
            class="mt-3.5 rounded-sm p-2 leading-[1.3] font-medium"
            :class="day.tone"
          >
            {{ day.event }}
          </p>
        </div>
      </div>

      <template v-else>
        <div v-for="row in LISTS[name]" :key="row.title" class="flex items-center gap-3 border-t px-4 py-3.5 first:border-t-0 sm:gap-4 sm:px-[18px]">
          <span v-if="row.date" class="w-14 shrink-0 text-sm text-muted">{{ row.date }}</span>
          <p class="min-w-0 flex-1 leading-[1.4]">
            <strong class="block text-[15px] font-semibold">{{ row.title }}</strong>
            <span class="block text-[13.5px] text-muted">{{ row.detail }}</span>
          </p>
          <Badge :variant="row.tone">{{ row.status }}</Badge>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BadgeVariants } from '~/components/ui/badge'

type MockName = 'roster' | 'risk' | 'chat' | 'evolution' | 'visits' | 'calendar' | 'offers'
type Tone = BadgeVariants['variant']

defineProps<{ name: MockName }>()

const WIDTHS: Record<MockName, string> = {
  roster: 'max-w-[400px]',
  risk: 'max-w-[400px]',
  chat: 'max-w-[400px]',
  evolution: 'max-w-[400px]',
  visits: 'max-w-[520px]',
  offers: 'max-w-[520px]',
  calendar: 'max-w-[620px]'
}

const ROSTER: { initials: string; name: string; status: string; tone: Tone }[] = [
  { initials: 'LM', name: 'Léa Martin', status: 'Aucun signal', tone: 'success' },
  { initials: 'KD', name: 'Kevin Dubois', status: 'Alerte', tone: 'destructive' },
  { initials: 'SB', name: 'Sofia Bensaïd', status: 'Vigilance', tone: 'warning' }
]

const RISK = [
  '3 absences non excusées sur les 30 derniers jours.',
  'Notes en baisse : 9,4/20 contre 12,8/20.',
  'Dernier rapport d’étape soumis il y a 41 jours.'
]

const EVOLUTION = [
  { label: 'Moyenne générale', value: '14,2/20', share: 71 },
  { label: 'Taux de présence', value: '96 %', share: 96 },
  { label: 'Compétences acquises', value: '62 %', share: 62 },
  { label: 'Missions terminées', value: '4 sur 6', share: 67 }
]

const YELLOW = 'bg-primary text-primary-foreground'
const WEEK: { label: string; event?: string; tone?: string }[] = [
  { label: 'Lun 9', event: 'Visite Léa M.', tone: YELLOW },
  { label: 'Mar 10' },
  { label: 'Mer 11', event: 'Cours DevOps', tone: 'bg-accented' },
  { label: 'Jeu 12', event: 'Visite Kevin D.', tone: YELLOW },
  { label: 'Ven 13', event: 'Rapport dû', tone: 'bg-inverted text-inverted' }
]

const LISTS: Partial<Record<MockName, { date?: string; title: string; detail: string; status: string; tone: Tone }[]>> = {
  visits: [
    { date: '18 nov.', title: 'Sofia Bensaïd', detail: 'Compte rendu conservé', status: 'Effectuée', tone: 'success' },
    { date: '12 déc.', title: 'Léa Martin', detail: 'Compte rendu à rédiger', status: 'À compléter', tone: 'warning' },
    { date: '12 janv.', title: 'Kevin Dubois', detail: 'Visite dans l’entreprise', status: 'Planifiée', tone: 'info' }
  ],
  offers: [
    { title: 'Développeur web en alternance', detail: 'Atelier Nord, Lille', status: 'Nouveau', tone: 'brand' },
    { title: 'Data analyst junior', detail: 'Groupe Vasseur, Lille', status: 'Candidature envoyée', tone: 'success' },
    { title: 'Technicien support', detail: 'Lumen Santé, Lille', status: 'Vue', tone: 'secondary' }
  ]
}
</script>

<style scoped>
.mock-avatar {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--ui-bg-accented);
  font-weight: 600;
}

.mock-avatar--on {
  background: var(--ui-primary);
  color: var(--px-ink);
}
</style>
