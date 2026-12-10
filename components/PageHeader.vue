<template>
  <!-- En-tête de page. Le titre se pose dans le bandeau que la coquille
       (`AppSidebarShell`) dessine en haut de la colonne : positionné en absolu
       par rapport à `.gcol`, il prend la place du bandeau quel que soit ce qui
       le précède dans la page (lien « Retour », alerte de chargement…). Le
       sous-titre et les actions restent dans le flux, sous le bandeau, sans
       trait. Hors coquille (impression), le titre reprend sa place normale. -->
  <!-- Sans sous-titre ni actions, rien ne reste dans le flux : `contents` évite
       que le conteneur vide prenne l'écart du `space-y` de la page. -->
  <div :class="{ contents: !subtitle && !$slots.actions }">
    <!-- Slot `band` : contenu libre dans le bandeau (fil d'Ariane d'une page
         dont le vrai titre est trop long pour y tenir) ; le bandeau n'est
         alors plus un titre. -->
    <div
      v-if="$slots.band"
      class="absolute inset-x-0 top-0 z-10 flex h-16 min-w-0 items-center pl-6 pr-6 md:pr-[calc(var(--band-end,0px)+1.5rem)] print:hidden"
    >
      <slot name="band" />
    </div>
    <h1
      v-else
      class="absolute inset-x-0 top-0 z-10 flex h-16 items-center pl-6 pr-6 md:pr-[calc(var(--band-end,0px)+1.5rem)] text-2xl font-medium leading-none tracking-[-0.035em] text-[var(--ui-text)] sm:text-[28px] print:static print:h-auto print:px-0 print:pb-2"
    >
      <span class="min-w-0 truncate">{{ title }}</span>
    </h1>
    <div
      v-if="subtitle || $slots.actions"
      class="flex flex-wrap items-center justify-between gap-4"
    >
      <p v-if="subtitle" class="min-w-0 text-[15px] text-[var(--ui-text-muted)]">{{ subtitle }}</p>
      <div v-if="$slots.actions" class="ml-auto max-w-full shrink-0">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title?: string; subtitle?: string }>()
</script>
