<template>
  <!-- En-tête de page : fil d'Ariane dans le bandeau de la coquille, titre à gauche,
       cellule grise à droite pour l'action de la page (slots `aside` et `actions`), ou
       illustration en pixels (slot `art`).
       Le fil d'Ariane est positionné par rapport à la colonne de `AppSidebarShell` :
       il rejoint le bandeau sans que la coquille connaisse la page. -->
  <header class="border-b print:border-0">
    <nav
      aria-label="Fil d'Ariane"
      class="app-x flex h-11 min-w-0 items-center gap-2.5 border-b text-[15px] text-muted md:absolute md:inset-x-0 md:top-0 md:h-14 md:border-b-0 md:pr-[200px] print:hidden"
      :class="{ 'max-md:hidden': !parent }"
    >
      <template v-if="parent">
        <NuxtLink :to="parent.to" class="shrink-0 hover:text-[var(--ui-text)]">{{ parent.label }}</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="truncate font-medium text-[var(--ui-text)]" aria-current="page">{{ title }}</span>
      </template>
      <span v-else>{{ spaceLabel }}</span>
    </nav>

    <slot name="title">
      <div
        :class="{
          'lg:grid': hasAside || $slots.art,
          'lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]': hasAside,
          'lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]': $slots.art
        }"
      >
        <div class="app-x flex flex-col justify-end pt-7 pb-6 md:pt-10 md:pb-7 print:p-0">
          <div v-if="$slots.lead" class="mb-5 flex flex-wrap items-center gap-2.5">
            <slot name="lead" />
          </div>
          <h1 class="text-4xl leading-[1.08] font-medium text-balance break-words text-[var(--ui-text)] md:text-[44px]">
            {{ title }}
          </h1>
          <p v-if="subtitle" class="mt-2.5 text-[17px] text-pretty text-muted">{{ subtitle }}</p>
          <slot />
        </div>
        <div
          v-if="hasAside"
          class="app-actions flex flex-col justify-end gap-4 border-t bg-muted px-5 py-5 md:px-8 md:py-7 lg:border-t-0 lg:border-l print:hidden"
        >
          <slot name="aside" />
          <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2.5">
            <slot name="actions" />
          </div>
        </div>
        <div v-if="$slots.art" class="on-paper relative hidden overflow-hidden lg:block print:hidden">
          <slot name="art" />
        </div>
      </div>
    </slot>
  </header>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  title: string
  subtitle?: string
  /** Page de rang supérieur : le fil d'Ariane sert de lien « Retour ». */
  parent?: { label: string; to: RouteLocationRaw }
}>()

const slots = useSlots()
const hasAside = computed(() => Boolean(slots.actions || slots.aside))

const { isTutor } = useSpaceNav()
const spaceLabel = computed(() => (isTutor.value ? 'Espace tuteur' : 'Mon espace'))
</script>
