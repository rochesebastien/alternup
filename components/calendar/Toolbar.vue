<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-2 sm:gap-4">
      <h2 class="flex items-baseline gap-1.5 min-w-0 flex-1">
        <span class="text-xl sm:text-2xl font-bold text-[var(--ui-text)] truncate capitalize">
          {{ title.months }}
        </span>
        <span class="text-sm font-normal text-[var(--ui-text-muted)] hidden sm:inline">
          {{ title.year }}
        </span>
      </h2>

      <Tabs
        :model-value="view"
        class="w-24 sm:w-48 shrink-0"
        @update:model-value="onViewChange"
      >
        <!-- `flex-auto` : largeur selon le libellé (« Semaine » déborderait d'un tiers fixe). -->
        <TabsList class="h-8 w-full" aria-label="Vue du calendrier">
          <TabsTrigger
            v-for="item in viewItems"
            :key="item.value"
            :value="item.value"
            class="flex-auto px-0 sm:px-2.5 text-xs"
          >
            <span class="sm:hidden">{{ item.label.charAt(0) }}</span>
            <span class="hidden sm:inline">{{ item.label }}</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div class="flex items-center gap-1 shrink-0">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Période précédente"
              @click="prev()"
            >
              <Icon name="i-lucide-chevron-left" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Précédent <Kbd>←</Kbd></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="sm"
              class="hidden sm:inline-flex"
              @click="today()"
            >
              Aujourd'hui
            </Button>
          </TooltipTrigger>
          <TooltipContent>Aujourd'hui <Kbd>T</Kbd></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Période suivante"
              @click="next()"
            >
              <Icon name="i-lucide-chevron-right" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Suivant <Kbd>→</Kbd></TooltipContent>
        </Tooltip>
      </div>

      <div v-if="$slots.actions" class="shrink-0">
        <slot name="actions" />
      </div>
    </div>

    <div class="hidden sm:flex items-center gap-4">
      <span
        v-for="category in categories"
        :key="category.id"
        class="flex items-center gap-1.5 text-xs text-[var(--ui-text-muted)]"
      >
        <span class="size-2 rounded-full shrink-0" :class="calendarDotClasses[category.id]" />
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
