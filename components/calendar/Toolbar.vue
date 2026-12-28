<template>
  <div class="border-b">
    <div class="flex h-14 items-stretch">
      <h2 class="app-x flex min-w-0 flex-1 items-center gap-2 text-[22px] font-medium">
        <span class="truncate first-letter:uppercase">{{ title.months }}</span>
        <span class="text-muted max-lg:hidden">{{ title.year }}</span>
      </h2>

      <div class="app-tabs !h-auto shrink-0 !border-b-0 border-l" role="group" aria-label="Vue du calendrier">
        <button
          v-for="item in viewItems"
          :key="item.value"
          type="button"
          class="app-tab max-lg:!px-4"
          :class="{ on: view === item.value }"
          :aria-pressed="view === item.value"
          @click="onViewChange(item.value)"
        >
          <span class="lg:hidden" aria-hidden="true">{{ item.label.charAt(0) }}</span>
          <span class="max-lg:sr-only">{{ item.label }}</span>
        </button>
      </div>

      <div class="flex shrink-0 items-center gap-1 px-2 sm:px-4">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon" aria-label="Période précédente" @click="prev()">
              <Icon name="i-pixel-angle-left-solid" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Précédent <Kbd>←</Kbd></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" class="text-[15px] max-lg:hidden" @click="today()">Aujourd'hui</Button>
          </TooltipTrigger>
          <TooltipContent>Aujourd'hui <Kbd>T</Kbd></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon" aria-label="Période suivante" @click="next()">
              <Icon name="i-pixel-angle-right-solid" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Suivant <Kbd>→</Kbd></TooltipContent>
        </Tooltip>
      </div>

      <div v-if="$slots.actions" class="flex shrink-0 items-center pr-4">
        <slot name="actions" />
      </div>
    </div>

    <div class="app-x hidden h-10 items-center gap-5 border-t sm:flex">
      <span v-for="category in categories" :key="category.id" class="flex items-center gap-2 text-sm text-muted">
        <span class="size-2 shrink-0 rounded-full" :class="calendarDotClasses[category.id]" />
        {{ category.label }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CalendarCategoryId } from '~/shared/utils/calendar-display'
import type { CalendarView } from '~/shared/utils/calendar-dates'
import { CALENDAR_CATEGORY_LABEL, calendarDotClasses } from './category-classes'

/**
 * Barre d'outils du calendrier : titre de la période, bascule jour/semaine/mois,
 * navigation précédent/aujourd'hui/suivant, et une légende compacte des
 * catégories. Le bouton de création (« Nouvel événement ») est injecté par le
 * workspace via le slot `#actions`, pas géré ici (le tuteur seul le fournit).
 */

const { view, title, setView, prev, next, today } = useCalendarContext()

interface ViewItem {
  label: string
  value: CalendarView
}

const viewItems: ViewItem[] = [
  { label: 'Jour', value: 'day' },
  { label: 'Semaine', value: 'week' },
  { label: 'Mois', value: 'month' }
]

function onViewChange(value: string | number): void {
  setView(value as CalendarView)
}

const categories = (Object.entries(CALENDAR_CATEGORY_LABEL) as [CalendarCategoryId, string][])
  .map(([id, label]) => ({ id, label }))
</script>
